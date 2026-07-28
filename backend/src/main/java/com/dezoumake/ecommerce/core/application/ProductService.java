package com.dezoumake.ecommerce.core.application;

import com.dezoumake.ecommerce.core.domain.Product;
import com.dezoumake.ecommerce.core.domain.ResourceNotFoundException;
import com.dezoumake.ecommerce.infrastructure.persistence.ProductRepository;
import com.dezoumake.ecommerce.infrastructure.web.dto.PageResponseDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.ProductDTO;
import com.dezoumake.ecommerce.infrastructure.web.dto.ProductVariantDTO;
import com.dezoumake.ecommerce.core.domain.ProductVariant;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@org.springframework.transaction.annotation.Transactional
public class ProductService {

    public PageResponseDTO<ProductDTO> findByCategoryAndActiveTrue(
            com.dezoumake.ecommerce.core.domain.ProductCategory category, int page, int size) {
        // Cria a paginação (mesmo padrão dos outros métodos)
        org.springframework.data.domain.PageRequest pageRequest = org.springframework.data.domain.PageRequest.of(page,
                size, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC,
                        "createdAt"));

        // Chama o repository que você já configurou
        org.springframework.data.domain.Page<com.dezoumake.ecommerce.core.domain.Product> productPage = productRepository
                .findByCategoryAndActiveTrue(category, pageRequest);

        // Converte a lista de entidades para DTOs
        java.util.List<ProductDTO> content = productPage.getContent().stream()
                .map(this::mapToDTO)
                .collect(java.util.stream.Collectors.toList());

        // Monta o objeto de resposta paginado
        return PageResponseDTO.<ProductDTO>builder()
                .content(content)
                .page(productPage.getNumber())
                .size(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Cacheable(value = "catalog", key = "'all'")
    public List<ProductDTO> findAll(boolean activeOnly) {
        if (activeOnly) {
            return productRepository.findAll().stream()
                    .filter(p -> p.getActive() != null && p.getActive())
                    .map(this::mapToDTO)
                    .collect(Collectors.toList());
        }
        return productRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public PageResponseDTO<ProductDTO> findPromotions(int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Product> promoPage = productRepository.findAllPromotions(pageRequest);

        List<ProductDTO> content = promoPage.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return PageResponseDTO.<ProductDTO>builder()
                .content(content)
                .page(promoPage.getNumber())
                .size(promoPage.getSize())
                .totalElements(promoPage.getTotalElements())
                .totalPages(promoPage.getTotalPages())
                .last(promoPage.isLast())
                .build();
    }

    public PageResponseDTO<ProductDTO> findFeatured(int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Product> featuredPage = productRepository.findAllFeatured(pageRequest);

        List<ProductDTO> content = featuredPage.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return PageResponseDTO.<ProductDTO>builder()
                .content(content)
                .page(featuredPage.getNumber())
                // ... restante dos campos do builder ...
                .build();
    }

    public PageResponseDTO<ProductDTO> findAllPaginated(int page, int size, String search, boolean activeOnly) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Product> productPage;
        if (search != null && !search.isBlank()) {
            if (activeOnly) {
                productPage = productRepository.findByNameContainingIgnoreCaseAndActive(search.trim(), pageRequest);
            } else {
                productPage = productRepository.findByNameContainingIgnoreCase(search.trim(), pageRequest);
            }
        } else {
            if (activeOnly) {
                productPage = productRepository.findAllActive(pageRequest);
            } else {
                productPage = productRepository.findAll(pageRequest);
            }
        }

        List<ProductDTO> content = productPage.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        return PageResponseDTO.<ProductDTO>builder()
                .content(content)
                .page(productPage.getNumber())
                .size(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }

    public ProductDTO findById(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToDTO(product);
    }

    @CacheEvict(value = "catalog", allEntries = true)
    public ProductDTO create(ProductDTO dto) {
        Product product = new Product();
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setStockQuantity(dto.getStockQuantity() != null ? dto.getStockQuantity() : 0);
        product.setImageUrl(dto.getImageUrl());
        product.setActive(dto.getActive() != null ? dto.getActive() : true);
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setIsNew(dto.getIsNew() != null ? dto.getIsNew() : false);
        product.setIsBestSeller(dto.getIsBestSeller() != null ? dto.getIsBestSeller() : false);
        product.setIsFeatured(dto.getIsFeatured() != null ? dto.getIsFeatured() : false);
        product.setCategory(dto.getCategory());

        if (dto.getVariants() != null) {
            List<ProductVariant> variants = dto.getVariants().stream()
                    .map(vDto -> {
                        ProductVariant v = new ProductVariant();
                        v.setColorName(vDto.getColorName());
                        v.setColorHex(vDto.getColorHex());
                        v.setStock(vDto.getStock());
                        v.setProduct(product);
                        return v;
                    })
                    .collect(Collectors.toList());
            product.setVariants(variants);

            // Calculate total stock from variants
            int totalStock = variants.stream().mapToInt(ProductVariant::getStock).sum();
            product.setStockQuantity(totalStock);
        }

        Product saved = productRepository.save(product);
        return mapToDTO(saved);
    }

    @CacheEvict(value = "catalog", allEntries = true)
    public ProductDTO update(UUID id, ProductDTO dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setStockQuantity(dto.getStockQuantity());
        product.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) {
            product.setActive(dto.getActive());
        }

        product.setOriginalPrice(dto.getOriginalPrice());
        product.setIsNew(dto.getIsNew() != null ? dto.getIsNew() : false);
        product.setIsBestSeller(dto.getIsBestSeller() != null ? dto.getIsBestSeller() : false);
        product.setIsFeatured(dto.getIsFeatured() != null ? dto.getIsFeatured() : false);
        product.setCategory(dto.getCategory());

        if (dto.getVariants() != null) {
            java.util.Map<UUID, ProductVariant> existingVariants = product.getVariants().stream()
                    .filter(v -> v.getId() != null)
                    .collect(Collectors.toMap(ProductVariant::getId, v -> v));

            List<ProductVariant> updatedVariants = new java.util.ArrayList<>();

            for (ProductVariantDTO vDto : dto.getVariants()) {
                if (vDto.getId() != null && existingVariants.containsKey(vDto.getId())) {
                    ProductVariant v = existingVariants.get(vDto.getId());
                    v.setColorName(vDto.getColorName());
                    v.setColorHex(vDto.getColorHex());
                    v.setStock(vDto.getStock());
                    updatedVariants.add(v);
                } else {
                    ProductVariant v = new ProductVariant();
                    v.setColorName(vDto.getColorName());
                    v.setColorHex(vDto.getColorHex());
                    v.setStock(vDto.getStock());
                    v.setProduct(product);
                    updatedVariants.add(v);
                }
            }

            product.getVariants().clear();
            product.getVariants().addAll(updatedVariants);

            // Update total stock from variants
            int totalStock = updatedVariants.stream().mapToInt(ProductVariant::getStock).sum();
            product.setStockQuantity(totalStock);
        }

        Product updated = productRepository.save(product);
        return mapToDTO(updated);
    }

    @CacheEvict(value = "catalog", allEntries = true)
    public void delete(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }

    private ProductDTO mapToDTO(Product product) {
        return ProductDTO.builder()
                .originalPrice(product.getOriginalPrice())
                .isNew(product.getIsNew())
                .isBestSeller(product.getIsBestSeller())
                .isFeatured(product.getIsFeatured())
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .imageUrl(product.getImageUrl())
                .active(product.getActive())
                .category(product.getCategory())
                .variants(product.getVariants() != null ? product.getVariants().stream()
                        .map(v -> ProductVariantDTO.builder()
                                .id(v.getId())
                                .colorName(v.getColorName())
                                .colorHex(v.getColorHex())
                                .stock(v.getStock())
                                .build())
                        .collect(Collectors.toList()) : null)
                .build();
    }

}
