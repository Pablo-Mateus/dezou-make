package com.dezoumake.ecommerce.infrastructure.persistence;

import com.dezoumake.ecommerce.core.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {
    Optional<Order> findByPaymentGatewayId(String paymentGatewayId);
}
