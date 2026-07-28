package com.dezoumake.ecommerce.infrastructure.web;

import com.dezoumake.ecommerce.core.application.ProductService;
import com.dezoumake.ecommerce.core.domain.ProductCategory;
import com.dezoumake.ecommerce.infrastructure.web.dto.PageResponseDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.ProductDTO;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/produtos")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/public/products/promotions")
    public ResponseEntity<PageResponseDTO<ProductDTO>> getPromotions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(productService.findPromotions(page, size));
    }

    @GetMapping("/public/products/featured")
    public ResponseEntity<PageResponseDTO<ProductDTO>> getFeatured(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(productService.findFeatured(page, size));
    }

    @GetMapping
    public ResponseEntity<PageResponseDTO<ProductDTO>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "true") boolean activeOnly,
            @RequestParam(required = false) ProductCategory category) {

        if (category != null) {
            return ResponseEntity.ok(productService.findByCategoryAndActiveTrue(category, page, size));
        }

        return ResponseEntity.ok(productService.findAllPaginated(page, size, search, activeOnly));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable UUID id) {
        return ResponseEntity.ok(productService.findById(id));
    }

    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO dto) {
        return new ResponseEntity<>(productService.create(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable UUID id, @Valid @RequestBody ProductDTO dto) {
        return ResponseEntity.ok(productService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable UUID id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
