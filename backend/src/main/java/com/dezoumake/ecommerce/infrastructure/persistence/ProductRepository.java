package com.dezoumake.ecommerce.infrastructure.persistence;

import com.dezoumake.ecommerce.core.domain.Product;
import com.dezoumake.ecommerce.core.domain.ProductCategory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Page<Product> findByCategoryAndActiveTrue(ProductCategory category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true OR p.active IS NULL")
    Page<Product> findAllActive(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%')) AND (p.active = true OR p.active IS NULL)")
    Page<Product> findByNameContainingIgnoreCaseAndActive(String name, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true AND p.isFeatured = true")
    Page<Product> findAllFeatured(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true AND p.originalPrice > p.price")
    Page<Product> findAllPromotions(Pageable pageable);
}
