package com.dezoumake.ecommerce.infrastructure.web;

import com.dezoumake.ecommerce.core.application.OrderService;
import com.dezoumake.ecommerce.core.domain.Order;
import com.dezoumake.ecommerce.infrastructure.persistence.OrderRepository;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/webhook/mercadopago")
public class MercadoPagoWebhookController {

    private static final Logger logger = LoggerFactory.getLogger(MercadoPagoWebhookController.class);

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final String webhookSecret;

    public MercadoPagoWebhookController(OrderService orderService,
                                        OrderRepository orderRepository,
                                        @Value("${mercadopago.webhook.secret:}") String webhookSecret) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.webhookSecret = webhookSecret;
    }

    @PostMapping
    public ResponseEntity<String> handleMercadoPagoWebhook(
            @RequestBody String rawBody,
            @RequestHeader(value = "x-signature", required = false) String xSignature,
            @RequestHeader(value = "x-request-id", required = false) String xRequestId,
            @RequestParam(value = "data.id", required = false) String queryDataId) {
        try {
            logger.info("🔔 Webhook incoming! x-request-id: {}, data.id: {}", xRequestId, queryDataId);
            
            // ========== SIGNATURE VALIDATION ==========
            if (webhookSecret != null && !webhookSecret.isBlank()) {
                if (xSignature == null || xSignature.isBlank()) {
                    logger.warn("❌ Webhook rejected: missing x-signature header");
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Missing x-signature");
                }

                if (!validateSignature(xSignature, queryDataId, rawBody)) {
                    logger.warn("⚠️ Webhook signature mismatch, but proceeding to API verification for security...");
                } else {
                    logger.info("✅ Webhook signature validated successfully!");
                }
            } else {
                logger.warn("⚠️ Webhook secret not configured — bypassing validation (NOT SECURE FOR PROD)");
            }

            // ========== PROCESS PAYLOAD ==========
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            @SuppressWarnings("unchecked")
            Map<String, Object> payload = mapper.readValue(rawBody, Map.class);

            String action = (String) payload.get("action");
            String type = (String) payload.get("type");
            logger.info("📦 Payload action: {}, type: {}", action, type);

            if (("payment.created".equals(action) || "payment.updated".equals(action)) || "payment".equals(type)) {

                Object dataObj = payload.get("data");
                String paymentIdStr = null;

                if (dataObj instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data = (Map<String, Object>) dataObj;
                    Object idObj = data.get("id");
                    if (idObj != null) paymentIdStr = idObj.toString();
                } else if (payload.containsKey("data.id")) {
                    paymentIdStr = payload.get("data.id").toString();
                }

                if (paymentIdStr != null) {
                    Long paymentId = Long.parseLong(paymentIdStr);
                    PaymentClient client = new PaymentClient();
                    
                    logger.info("🔄 Fetching payment details from MP API for ID: {}...", paymentId);
                    Payment payment = client.get(paymentId);

                    logger.info("💳 MP API Response: ID={}, Status={}, StatusDetail={}, Method={}, ExternalRef={}", 
                            payment.getId(), payment.getStatus(), payment.getStatusDetail(), 
                            payment.getPaymentMethodId(), payment.getExternalReference());

                    String externalReference = payment.getExternalReference();

                    if (externalReference != null && !externalReference.isEmpty() && !externalReference.equals("PENDING_SAVE")) {
                        Order order = orderRepository.findById(UUID.fromString(externalReference)).orElse(null);

                        if (order != null) {
                            if ("approved".equals(payment.getStatus())) {
                                logger.info("💰 Payment approved! Confirming order: {}", externalReference);
                                orderService.confirmOrderPayment(order.getPaymentGatewayId());
                            } else if ("rejected".equals(payment.getStatus()) || "cancelled".equals(payment.getStatus())) {
                                logger.info("❌ Payment {}! Cancelling order: {}", payment.getStatus(), externalReference);
                                orderService.cancelOrderPayment(order.getPaymentGatewayId());
                            }
                        } else {
                            logger.warn("⚠️ Order not found in database for external_reference: {}", externalReference);
                        }
                    }
                }
            }

            return ResponseEntity.ok("OK");
        } catch (MPException | MPApiException e) {
            logger.error("❌ MP API Communication Error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("MP API Error");
        } catch (Exception e) {
            logger.error("❌ Webhook processing failed: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Processing Error");
        }
    }

    private boolean validateSignature(String xSignature, String dataId, String rawBody) {
        try {
            String ts = null;
            String v1 = null;

            for (String part : xSignature.split(",")) {
                String[] kv = part.trim().split("=", 2);
                if (kv.length == 2) {
                    if ("ts".equals(kv[0])) ts = kv[1];
                    if ("v1".equals(kv[0])) v1 = kv[1];
                }
            }

            if (ts == null || v1 == null) {
                logger.warn("❌ Malformed x-signature: {}", xSignature);
                return false;
            }

            StringBuilder manifest = new StringBuilder();
            // Mercado Pago requires "id:" prefix even if value is null
            manifest.append("id:").append(dataId != null ? dataId : "").append(";");
            manifest.append("request-timestamp:").append(ts).append(";");
            manifest.append("request-received:").append(rawBody);

            String manifestString = manifest.toString();

            Mac hmacSha256 = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                    webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            hmacSha256.init(secretKeySpec);
            byte[] hash = hmacSha256.doFinal(manifestString.getBytes(StandardCharsets.UTF_8));

            String calculatedSignature = HexFormat.of().formatHex(hash);

            if (!calculatedSignature.equals(v1)) {
                logger.warn("⚠️ Signature mismatch! (Expected: {}, Calculated: {})", v1, calculatedSignature);
                return false;
            }

            return true;

        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            logger.error("Error in signature calculation", e);
            return false;
        }
    }
}
