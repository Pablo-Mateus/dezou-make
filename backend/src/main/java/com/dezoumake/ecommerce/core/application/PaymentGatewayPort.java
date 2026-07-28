package com.dezoumake.ecommerce.core.application;

import java.math.BigDecimal;

public interface PaymentGatewayPort {

    // PIX Transparent Checkout - returns QR code data
    PixPaymentResult createPixPayment(BigDecimal amount, String orderId, String payerEmail);

    // Card Checkout Pro - returns preference ID for Wallet Brick
    CardPaymentResult createCardPreference(BigDecimal amount, String orderId);

    // Card Transparent Checkout - processes payment directly with token
    CardPaymentResult processCardPayment(BigDecimal amount, String orderId, String payerEmail, String token, String paymentMethodId, String issuerId, Integer installments);

    record PixPaymentResult(
        String paymentGatewayId,
        String pixQrCode,
        String pixQrCodeBase64,
        String pixCopyPaste
    ) {}

    record CardPaymentResult(
        String paymentGatewayId,
        String preferenceId
    ) {}
}
