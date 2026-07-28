package com.dezoumake.ecommerce.infrastructure.web;

import com.dezoumake.ecommerce.core.domain.SystemSetting;
import com.dezoumake.ecommerce.infrastructure.persistence.SystemSettingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin/settings")
public class AdminSettingController {

    private final SystemSettingRepository repository;

    public AdminSettingController(SystemSettingRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Iterable<SystemSetting>> getAll() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/{key}")
    public ResponseEntity<SystemSetting> update(@PathVariable String key, @RequestBody Map<String, String> payload) {
        String value = payload.get("value");
        SystemSetting setting = repository.findById(key)
                .orElse(new SystemSetting(key, value));
        setting.setSettingValue(value);
        return ResponseEntity.ok(repository.save(setting));
    }
}
