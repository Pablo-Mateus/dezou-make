package com.dezoumake.ecommerce.infrastructure.notification;

import com.dezoumake.ecommerce.core.application.NotificationPort;
import com.dezoumake.ecommerce.core.domain.Order;
import com.dezoumake.ecommerce.core.domain.OrderItem;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.dezoumake.ecommerce.infrastructure.persistence.SystemSettingRepository;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class SmtpEmailAdapter implements NotificationPort {

    private final JavaMailSender mailSender;
    private final SystemSettingRepository settingRepository;

    public SmtpEmailAdapter(JavaMailSender mailSender, SystemSettingRepository settingRepository) {
        this.mailSender = mailSender;
        this.settingRepository = settingRepository;
    }

    @Override
    public void sendOrderConfirmation(Order order) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("hello@dezoumake.com");
            message.setTo(order.getCustomerEmail());
            message.setSubject("Dezou Make - Pagamento Confirmado!");

            // Fetch WhatsApp Number
            String adminWa = settingRepository.findById("ADMIN_WHATSAPP")
                    .map(setting -> setting.getSettingValue())
                    .orElse("");

            StringBuilder text = new StringBuilder();
            text.append("Olá! O pagamento do seu pedido foi confirmado com sucesso.\n\n");
            text.append("Resumo do seu pedido (ID: ").append(order.getId()).append("):\n");
            
            StringBuilder itemsSummary = new StringBuilder();
            for (OrderItem item : order.getItems()) {
                String line = "- " + item.getQuantity() + "x " + item.getProduct().getName() + " (R$ " + item.getUnitPrice() + " un.)\n";
                text.append(line);
                itemsSummary.append(line);
            }
            
            text.append("\nValor Total: R$ ").append(order.getTotalAmount()).append("\n\n");
            
            if (!adminWa.isEmpty()) {
                text.append("Por favor, clique no link abaixo para nos chamar no WhatsApp e combinarmos os detalhes da entrega/retirada:\n");
                
                String waMessage = "🛍️ *Novo Pedido Pago - Dezou Make*\n\n" +
                        "*ID:* " + order.getId() + "\n" +
                        "*Cliente:* " + order.getCustomerEmail() + "\n\n" +
                        "*Produtos:*\n" + itemsSummary.toString() + "\n" +
                        "*Total:* R$ " + order.getTotalAmount() + "\n\n" +
                        "*Status:* Pagamento Confirmado";
                
                String encodedWaMessage = URLEncoder.encode(waMessage, StandardCharsets.UTF_8.toString());
                text.append("👉 https://wa.me/").append(adminWa).append("?text=").append(encodedWaMessage).append("\n\n");
            } else {
                text.append("Responderemos este e-mail em breve com os próximos passos para entrega.\n\n");
            }

            text.append("Com carinho,\nEquipe Dezou Make.");

            message.setText(text.toString());
            mailSender.send(message);
            
        } catch (Exception e) {
            // Em produção você utilizaria logs fortes aqui (ex: Slf4j) ou fila (RabbitMQ)
            System.err.println("Erro ao tentar disparar o Email SMTP:" + e.getMessage());
        }
    }
}
