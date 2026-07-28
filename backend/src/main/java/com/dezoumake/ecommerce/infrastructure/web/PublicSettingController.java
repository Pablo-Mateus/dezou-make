package com.dezoumake.ecommerce.infrastructure.web;

import com.dezoumake.ecommerce.core.domain.SystemSetting;
import com.dezoumake.ecommerce.infrastructure.persistence.SystemSettingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/public/settings")
public class PublicSettingController {

    private final SystemSettingRepository repository;

    public PublicSettingController(SystemSettingRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{key}")
    public ResponseEntity<String> getSetting(@PathVariable String key) {
        // We only allow reading specific keys publicly for security
        if (!key.equals("ADMIN_WHATSAPP")) {
            return ResponseEntity.status(403).build();
        }

        return repository.findById(key)
                .map(setting -> ResponseEntity.ok(setting.getSettingValue()))
                .orElse(ResponseEntity.notFound().build());
    }
}
