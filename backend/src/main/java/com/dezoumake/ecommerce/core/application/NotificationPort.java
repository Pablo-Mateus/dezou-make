package com.dezoumake.ecommerce.core.application;

import com.dezoumake.ecommerce.core.domain.Order;

public interface NotificationPort {
    void sendOrderConfirmation(Order order);
}
