package com.poco.core.global.response;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Pageable;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PaginationResponse<T> {
    private List<T> items;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;

    public static <T> PaginationResponse<T> of(List<T> items, int page, int size, long totalElements, int totalPages) {
        return new PaginationResponse<>(items, page, size, totalElements, totalPages);
    }

    public static <T> PaginationResponse<T> of(List<T> items, Pageable pageable, long totalElements) {
        int totalPages = pageable.getPageSize() == 0 ? 1 : (int) Math.ceil((double) totalElements / pageable.getPageSize());
        return new PaginationResponse<>(items, pageable.getPageNumber(), pageable.getPageSize(), totalElements, totalPages);
    }

    public static <T> PaginationResponse<T> from(org.springframework.data.domain.Page<T> page) {
        return new PaginationResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    public static <T> PaginationResponse<T> from(org.springframework.data.domain.PageImpl<T> page) {
        return new PaginationResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}
