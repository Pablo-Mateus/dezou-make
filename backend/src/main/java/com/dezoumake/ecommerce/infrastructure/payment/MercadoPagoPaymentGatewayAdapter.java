package com.dezoumake.ecommerce.infrastructure.payment;

import com.dezoumake.ecommerce.core.application.PaymentGatewayPort;
import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.payment.PaymentCreateRequest;
import com.mercadopago.client.payment.PaymentPayerRequest;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.core.MPRequestOptions;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;
import com.mercadopago.resources.preference.Preference;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class MercadoPagoPaymentGatewayAdapter implements PaymentGatewayPort {

    private final String frontendUrl;
    private final String backendUrl;
    private static final Logger logger = LoggerFactory.getLogger(MercadoPagoPaymentGatewayAdapter.class);

    public MercadoPagoPaymentGatewayAdapter(
            @Value("${mercadopago.access-token}") String accessToken,
            @Value("${app.frontend-url}") String frontendUrl,
            @Value("${app.backend-url}") String backendUrl) {
        MercadoPagoConfig.setAccessToken(accessToken);
        this.frontendUrl = frontendUrl != null && frontendUrl.endsWith("/")
                ? frontendUrl.substring(0, frontendUrl.length() - 1)
                : frontendUrl;
        this.backendUrl = backendUrl != null && backendUrl.endsWith("/")
                ? backendUrl.substring(0, backendUrl.length() - 1)
                : backendUrl;
    }

    @Override
    public PixPaymentResult createPixPayment(BigDecimal amount, String orderId, String payerEmail) {
        try {
            PaymentClient client = new PaymentClient();

            PaymentCreateRequest request = PaymentCreateRequest.builder()
                    .transactionAmount(amount)
                    .description("Pedido Dezou Make #" + orderId)
                    .paymentMethodId("pix")
                    .externalReference(orderId)
                    .notificationUrl(backendUrl + "/webhook/mercadopago")
                    .payer(PaymentPayerRequest.builder()
                            .email(payerEmail)
                            .build())
                    .build();

            // Idempotency key to prevent duplicate payments
            Map<String, String> headers = new HashMap<>();
            headers.put("X-Idempotency-Key", UUID.randomUUID().toString());

            MPRequestOptions requestOptions = MPRequestOptions.builder()
                    .customHeaders(headers)
                    .build();

            Payment payment = client.create(request, requestOptions);

            logger.info("PIX payment created: id={}, status={}", payment.getId(), payment.getStatus());

            // Extract PIX data from point_of_interaction
            String pixQrCode = null;
            String pixQrCodeBase64 = null;
            String pixCopyPaste = null;

            if (payment.getPointOfInteraction() != null
                    && payment.getPointOfInteraction().getTransactionData() != null) {
                var transactionData = payment.getPointOfInteraction().getTransactionData();
                pixQrCode = transactionData.getQrCode();
                pixQrCodeBase64 = transactionData.getQrCodeBase64();
                pixCopyPaste = transactionData.getQrCode();
            }

            return new PixPaymentResult(
                    payment.getId().toString(),
                    pixQrCode,
                    pixQrCodeBase64,
                    pixCopyPaste);

        } catch (MPApiException e) {
            logger.error("Erro API Mercado Pago (PIX)");
            logger.error("Status: {}", e.getStatusCode());
            logger.error("Response: {}", e.getApiResponse().getContent(), e);
            throw new RuntimeException("Erro API Mercado Pago", e);
        } catch (MPException e) {
            logger.error("Erro SDK Mercado Pago (PIX)", e);
            throw new RuntimeException("Erro SDK Mercado Pago", e);
        }
    }

    @Override
    public CardPaymentResult createCardPreference(BigDecimal amount, String orderId) {
        try {
            PreferenceClient client = new PreferenceClient();

            PreferenceItemRequest item = PreferenceItemRequest.builder()
                    .title("Pedido Dezou Make #" + orderId)
                    .quantity(1)
                    .unitPrice(amount)
                    .currencyId("BRL")
                    .build();

            java.util.List<com.mercadopago.client.preference.PreferencePaymentMethodRequest> excludedMethods = new java.util.ArrayList<>();
            excludedMethods.add(com.mercadopago.client.preference.PreferencePaymentMethodRequest.builder().id("pix").build());
            excludedMethods.add(com.mercadopago.client.preference.PreferencePaymentMethodRequest.builder().id("bolbradesco").build());

            PreferenceRequest request = PreferenceRequest.builder()
                    .items(Collections.singletonList(item))
                    .paymentMethods(com.mercadopago.client.preference.PreferencePaymentMethodsRequest.builder()
                            .excludedPaymentMethods(excludedMethods)
                            .build())
                    .externalReference(orderId)
                    .backUrls(com.mercadopago.client.preference.PreferenceBackUrlsRequest.builder()
                            .success(frontendUrl + "/checkout/success")
                            .failure(frontendUrl + "/checkout/failure")
                            .pending(frontendUrl + "/checkout/pending")
                            .build())
                    .autoReturn("all")
                    .notificationUrl(backendUrl + "/webhook/mercadopago")
                    .build();

            Preference preference = client.create(request);

            logger.info("Card preference created: id={}", preference.getId());

            return new CardPaymentResult(preference.getId(), preference.getId());

        } catch (MPApiException e) {
            logger.error("Erro API Mercado Pago (Card)");
            logger.error("Status: {}", e.getStatusCode());
            logger.error("Response: {}", e.getApiResponse().getContent(), e);
            throw new RuntimeException("Erro API Mercado Pago", e);
        } catch (MPException e) {
            logger.error("Erro SDK Mercado Pago (Card)", e);
            throw new RuntimeException("Erro SDK Mercado Pago", e);
        }
    }

    @Override
    public CardPaymentResult processCardPayment(BigDecimal amount, String orderId, String payerEmail, String token, String paymentMethodId, String issuerId, Integer installments) {
        try {
            PaymentClient client = new PaymentClient();

            PaymentCreateRequest request = PaymentCreateRequest.builder()
                    .transactionAmount(amount)
                    .token(token)
                    .description("Pedido Dezou Make #" + orderId)
                    .installments(installments)
                    .paymentMethodId(paymentMethodId)
                    .issuerId(issuerId)
                    .externalReference(orderId)
                    .notificationUrl(backendUrl + "/webhook/mercadopago")
                    .payer(PaymentPayerRequest.builder()
                            .email(payerEmail)
                            .build())
                    .build();

            // Idempotency key to prevent duplicate payments
            Map<String, String> headers = new HashMap<>();
            headers.put("X-Idempotency-Key", UUID.randomUUID().toString());

            MPRequestOptions requestOptions = MPRequestOptions.builder()
                    .customHeaders(headers)
                    .build();

            Payment payment = client.create(request, requestOptions);

            logger.info("Card payment processed: id={}, status={}", payment.getId(), payment.getStatus());

            return new CardPaymentResult(payment.getId().toString(), null);

        } catch (MPApiException e) {
            logger.error("Erro API Mercado Pago (Card Payment)");
            logger.error("Status: {}", e.getStatusCode());
            logger.error("Response: {}", e.getApiResponse().getContent(), e);
            throw new RuntimeException("Erro API Mercado Pago", e);
        } catch (MPException e) {
            logger.error("Erro SDK Mercado Pago (Card Payment)", e);
            throw new RuntimeException("Erro SDK Mercado Pago", e);
        }
    }
}
