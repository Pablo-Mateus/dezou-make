package com.dezoumake.ecommerce.infrastructure.web.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ChangePasswordDTO {
    @NotBlank(message = "A senha atual é obrigatória")
    private String currentPassword;
    
    @NotBlank(message = "A nova senha é obrigatória")
    private String newPassword;
}
