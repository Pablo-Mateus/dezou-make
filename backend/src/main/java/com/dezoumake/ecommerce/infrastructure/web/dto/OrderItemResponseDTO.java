package com.dezoumake.ecommerce.infrastructure.web.dto;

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
public class OrderItemResponseDTO {
    private UUID productId;
    private String productName;
    private Integer quantity;
    private BigDecimal price;
    private UUID variantId;
    private String colorName;
}
