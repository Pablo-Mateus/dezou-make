package com.dezoumake.ecommerce.config;

import com.dezoumake.ecommerce.core.domain.AdminUser;
import com.dezoumake.ecommerce.infrastructure.persistence.AdminUserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DataSeederTest {

    @Test
    void doesNotCreateAdminWhenCredentialsAreNotConfigured() throws Exception {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(0L);

        DataSeeder seeder = new DataSeeder();
        CommandLineRunner runner = seeder.seedAdminUser(repository, encoder);
        runner.run();

        verify(repository, never()).save(any(AdminUser.class));
        verifyNoInteractions(encoder);
    }

    @Test
    void createsAdminFromEnvironmentConfiguration() throws Exception {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(0L);
        when(encoder.encode("safe-test-password")).thenReturn("encoded-password");

        DataSeeder seeder = new DataSeeder();
        ReflectionTestUtils.setField(seeder, "adminEmail", "admin@example.invalid");
        ReflectionTestUtils.setField(seeder, "adminPassword", "safe-test-password");
        CommandLineRunner runner = seeder.seedAdminUser(repository, encoder);
        runner.run();

        verify(encoder).encode("safe-test-password");
        verify(repository).save(argThat(admin ->
                "admin@example.invalid".equals(admin.getEmail())
                        && "encoded-password".equals(admin.getPassword())));
    }
}
