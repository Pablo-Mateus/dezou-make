package com.dezoumake.ecommerce.infrastructure.persistence;

import com.dezoumake.ecommerce.core.domain.SystemSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SystemSettingRepository extends JpaRepository<SystemSetting, String> {
}
