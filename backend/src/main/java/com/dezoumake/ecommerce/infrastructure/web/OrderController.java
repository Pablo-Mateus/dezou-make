package com.dezoumake.ecommerce.infrastructure.web;

import com.dezoumake.ecommerce.core.application.OrderService;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderCreateDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderPublicResponseDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderResponseDTO;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/pedidos")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponseDTO> processCheckout(@Valid @RequestBody OrderCreateDTO dto) {
        return new ResponseEntity<>(orderService.processCheckout(dto), HttpStatus.CREATED);
    }

    /**
     * Admin endpoint — returns full order list.
     */
    @GetMapping("/admin/lista")
    public ResponseEntity<List<OrderResponseDTO>> getAllOrders() {
        return ResponseEntity.ok(orderService.findAllOrders());
    }

    /**
     * Admin endpoint — returns full order data.
     */
    @GetMapping("/admin/{id}")
    public ResponseEntity<OrderResponseDTO> getOrderByIdAdmin(@PathVariable UUID id) {
        return ResponseEntity.ok(orderService.findOrderById(id));
    }

    /**
     * Public endpoint — returns limited data (no contact info).
     * Used by CheckoutSuccessPage.
     */
    @GetMapping("/{id}")
    public ResponseEntity<OrderPublicResponseDTO> getOrderById(@PathVariable UUID id) {
        return ResponseEntity.ok(orderService.findOrderByIdPublic(id));
    }

    /**
     * Lightweight polling endpoint for status.
     */
    @GetMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> getOrderStatus(@PathVariable UUID id) {
        String status = orderService.getOrderStatus(id);
        return ResponseEntity.ok(Map.of("status", status));
    }
}
