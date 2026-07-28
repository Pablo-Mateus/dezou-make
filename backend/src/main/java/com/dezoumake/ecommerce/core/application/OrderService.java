package com.dezoumake.ecommerce.core.application;

import com.dezoumake.ecommerce.core.domain.*;
import com.dezoumake.ecommerce.infrastructure.persistence.OrderRepository;
import com.dezoumake.ecommerce.infrastructure.persistence.ProductRepository;
import com.dezoumake.ecommerce.infrastructure.persistence.ProductVariantRepository;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderCreateDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderItemDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.OrderResponseDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final PaymentGatewayPort paymentGateway;
    private final NotificationPort notificationPort;

    public OrderService(OrderRepository orderRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            PaymentGatewayPort paymentGateway,
            NotificationPort notificationPort) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.paymentGateway = paymentGateway;
        this.notificationPort = notificationPort;
    }

    @Transactional
    public OrderResponseDTO processCheckout(OrderCreateDTO orderCreateDTO) {
        Order order = new Order();
        order.setCustomerEmail(orderCreateDTO.getCustomerEmail());
        order.setCustomerName(orderCreateDTO.getCustomerName());
        order.setZip(orderCreateDTO.getZip());
        order.setAddress(orderCreateDTO.getAddress());
        order.setNumber(orderCreateDTO.getNumber());
        order.setComplement(orderCreateDTO.getComplement());
        order.setNeighborhood(orderCreateDTO.getNeighborhood());
        order.setCity(orderCreateDTO.getCity());
        order.setStatus(OrderStatus.PENDING); // Initial status

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemDTO itemDto : orderCreateDTO.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Product not found with id: " + itemDto.getProductId()));

            ProductVariant variant = null;
            if (itemDto.getVariantId() != null) {
                variant = variantRepository.findById(itemDto.getVariantId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Variant not found with id: " + itemDto.getVariantId()));

                if (!variant.getProduct().getId().equals(product.getId())) {
                    throw new IllegalArgumentException("Variant does not belong to the product: " + product.getName());
                }

                if (variant.getStock() < itemDto.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock for color: " + variant.getColorName());
                }
            } else {
                if (product.getStockQuantity() < itemDto.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock for product: " + product.getName());
                }
            }

            // Stock will be decreased upon payment confirmation

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setVariant(variant);
            orderItem.setQuantity(itemDto.getQuantity());
            orderItem.setUnitPrice(product.getPrice());

            // Add to order
            order.addItem(orderItem);

            // Calculate item total and append to order total
            totalAmount = totalAmount.add(product.getPrice().multiply(new BigDecimal(itemDto.getQuantity())));
        }

        order.setTotalAmount(totalAmount);

        // 1. Save the order first to generate a real UUID
        Order savedOrder = orderRepository.save(order);
        String orderIdStr = savedOrder.getId().toString();

        // 2. Create payment based on selected method
        String paymentMethod = orderCreateDTO.getPaymentMethod();
        boolean isCard = "CARD".equalsIgnoreCase(paymentMethod);

        PaymentGatewayPort.PixPaymentResult pixResult = null;
        PaymentGatewayPort.CardPaymentResult cardResult = null;

        if (isCard) {
            if (orderCreateDTO.getToken() != null && !orderCreateDTO.getToken().isBlank()) {
                // Direct Card payment via Brick token
                cardResult = paymentGateway.processCardPayment(
                        totalAmount,
                        orderIdStr,
                        orderCreateDTO.getPayerEmail(),
                        orderCreateDTO.getToken(),
                        orderCreateDTO.getPaymentMethodId(),
                        orderCreateDTO.getIssuerId(),
                        orderCreateDTO.getInstallments());
            } else {
                // Fallback to Preference if no token (e.g. legacy or redirect flow)
                cardResult = paymentGateway.createCardPreference(totalAmount, orderIdStr);
            }
            savedOrder.setPaymentGatewayId(cardResult.paymentGatewayId());
        } else {
            pixResult = paymentGateway.createPixPayment(totalAmount, orderIdStr, orderCreateDTO.getPayerEmail());
            savedOrder.setPaymentGatewayId(pixResult.paymentGatewayId());
        }

        // 3. Update the order with the Gateway ID and save again
        savedOrder = orderRepository.save(savedOrder);

        // 4. Return the response with payment data
        return mapToResponseDTO(savedOrder, pixResult, cardResult);
    }

    public List<OrderResponseDTO> findAllOrders() {
        return orderRepository.findAll().stream()
                .map(order -> mapToResponseDTO(order, null, null))
                .collect(Collectors.toList());
    }

    public String getOrderStatus(java.util.UUID id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado"));
        return order.getStatus().name();
    }

    private OrderResponseDTO mapToResponseDTO(Order order,
            PaymentGatewayPort.PixPaymentResult pixResult,
            PaymentGatewayPort.CardPaymentResult cardResult) {
        java.util.List<com.dezoumake.ecommerce.infrastructure.web.dto.OrderItemResponseDTO> itemDTOs = order.getItems()
                .stream()
                .map(item -> com.dezoumake.ecommerce.infrastructure.web.dto.OrderItemResponseDTO.builder()
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .price(item.getUnitPrice())
                        .variantId(item.getVariant() != null ? item.getVariant().getId() : null)
                        .colorName(item.getVariant() != null ? item.getVariant().getColorName() : null)
                        .build())
                .collect(Collectors.toList());

        OrderResponseDTO.OrderResponseDTOBuilder builder = OrderResponseDTO.builder()
                .id(order.getId())
                .customerName(order.getCustomerName())
                .customerEmail(order.getCustomerEmail())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
                .items(itemDTOs)
                .zip(order.getZip())
                .address(order.getAddress())
                .number(order.getNumber())
                .complement(order.getComplement())
                .neighborhood(order.getNeighborhood())
                .city(order.getCity());

        if (pixResult != null) {
            builder.pixQrCode(pixResult.pixQrCode())
                   .pixQrCodeBase64(pixResult.pixQrCodeBase64())
                   .pixCopyPaste(pixResult.pixCopyPaste());
        }

        if (cardResult != null) {
            builder.clientSecret(cardResult.preferenceId());
        }

        return builder.build();
    }

    @Transactional
    public void confirmOrderPayment(String paymentGatewayId) {
        Order order = orderRepository.findByPaymentGatewayId(paymentGatewayId)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Order not found with gateway ID: " + paymentGatewayId));

        if (order.getStatus() == OrderStatus.PAID) {
            return; // Already processed
        }

        order.setStatus(OrderStatus.PAID);

        // Decrease stock
        for (OrderItem item : order.getItems()) {
            ProductVariant variant = item.getVariant();
            Product product = item.getProduct();

            if (variant != null) {
                // 1. Decrease variant stock
                int newVariantStock = variant.getStock() - item.getQuantity();
                variant.setStock(Math.max(0, newVariantStock));
                variantRepository.save(variant);

                // 2. Sync product total stock
                int totalProductStock = product.getVariants().stream()
                        .mapToInt(ProductVariant::getStock)
                        .sum();
                product.setStockQuantity(totalProductStock);
            } else {
                // 1. Decrease product stock directly
                int newProductStock = product.getStockQuantity() - item.getQuantity();
                product.setStockQuantity(Math.max(0, newProductStock));
            }
            productRepository.save(product);
        }

        orderRepository.save(order);
        notificationPort.sendOrderConfirmation(order);
    }

    @Transactional
    public void cancelOrderPayment(String paymentGatewayId) {
        Order order = orderRepository.findByPaymentGatewayId(paymentGatewayId)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Order not found with gateway ID: " + paymentGatewayId));

        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.PAID) {
            return; // Already processed or paid
        }

        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
    }

    public OrderResponseDTO findOrderById(java.util.UUID id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));
        return mapToResponseDTO(order, null, null);
    }

    /**
     * Returns limited order data for public (unauthenticated) access.
     * Does NOT expose customer personal info.
     */
    public com.dezoumake.ecommerce.infrastructure.web.dto.OrderPublicResponseDTO findOrderByIdPublic(java.util.UUID id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        java.util.List<com.dezoumake.ecommerce.infrastructure.web.dto.OrderItemResponseDTO> itemDTOs = order.getItems()
                .stream()
                .map(item -> com.dezoumake.ecommerce.infrastructure.web.dto.OrderItemResponseDTO.builder()
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .price(item.getUnitPrice())
                        .variantId(item.getVariant() != null ? item.getVariant().getId() : null)
                        .colorName(item.getVariant() != null ? item.getVariant().getColorName() : null)
                        .build())
                .collect(Collectors.toList());

        return com.dezoumake.ecommerce.infrastructure.web.dto.OrderPublicResponseDTO.builder()
                .id(order.getId())
                .customerName(order.getCustomerName())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
                .items(itemDTOs)
                .zip(order.getZip())
                .address(order.getAddress())
                .number(order.getNumber())
                .complement(order.getComplement())
                .neighborhood(order.getNeighborhood())
                .city(order.getCity())
                .build();
    }
}
