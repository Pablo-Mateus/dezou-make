package com.dezoumake.ecommerce.infrastructure.web.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreateDTO {

    @NotBlank(message = "Contato do cliente é obrigatório")
    private String customerEmail;

    @NotBlank(message = "Nome do cliente é obrigatório")
    private String customerName;

    // "PIX" or "CARD" - defaults to PIX if not specified
    private String paymentMethod;

    // Real email for payment gateway (Mercado Pago requires valid email)
    @jakarta.validation.constraints.Email(message = "E-mail inválido")
    private String payerEmail;

    @Valid
    @NotEmpty(message = "Order must contain at least one item")
    private List<OrderItemDTO> items;

    private String zip;
    private String address;
    private String number;
    private String complement;
    private String neighborhood;
    private String city;

    // Payment Brick data (for Card payments)
    private String token;
    private String issuerId;
    private Integer installments;
    private String paymentMethodId;
}
