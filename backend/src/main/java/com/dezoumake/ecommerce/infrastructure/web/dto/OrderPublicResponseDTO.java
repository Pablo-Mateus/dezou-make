package com.dezoumake.ecommerce.infrastructure.web.dto;

import com.dezoumake.ecommerce.core.domain.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;
import java.util.List;

/**
 * Limited order response for public (unauthenticated) access.
 * Exposes customer name for the success page, but hides email/whatsapp.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderPublicResponseDTO {
    private UUID id;
    private String customerName; // Included for UX on success page
    private OrderStatus status;
    private BigDecimal totalAmount;
    private String createdAt;
    private List<OrderItemResponseDTO> items;
    private String zip;
    private String address;
    private String number;
    private String complement;
    private String neighborhood;
    private String city;
}
