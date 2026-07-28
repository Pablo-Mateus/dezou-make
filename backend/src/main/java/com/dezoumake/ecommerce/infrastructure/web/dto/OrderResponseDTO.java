package com.dezoumake.ecommerce.infrastructure.web.dto;

import com.dezoumake.ecommerce.core.domain.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponseDTO {
    private UUID id;
    private String customerEmail;
    private String customerName;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private String createdAt;
    private String clientSecret; // Kept for backward compatibility (null for PIX)
    private java.util.List<OrderItemResponseDTO> items;
    private String zip;
    private String address;
    private String number;
    private String complement;
    private String neighborhood;
    private String city;

    // PIX Transparent Checkout fields
    private String pixQrCode;
    private String pixQrCodeBase64;
    private String pixCopyPaste;
}
