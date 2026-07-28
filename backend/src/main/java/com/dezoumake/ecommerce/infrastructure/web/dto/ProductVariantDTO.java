package com.dezoumake.ecommerce.infrastructure.web.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantDTO {
    private UUID id;

    @NotBlank(message = "Variant color name is required")
    private String colorName;

    @NotBlank(message = "Variant color hex is required")
    private String colorHex;

    @NotNull(message = "Variant stock is required")
    @Min(value = 0, message = "Stock cannot be negative")
    private Integer stock;
}
