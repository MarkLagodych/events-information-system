package cz.vut.iis26.eventsis.http.shared;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

public class HttpUtils {

    public static Pageable createPageable(
        int page,
        int size,
        String primarySortBy,
        String secondarySortBy,
        boolean ascending
    ) {
        Sort.Order primarySort = ascending ? Sort.Order.asc(primarySortBy) : Sort.Order.desc(primarySortBy);
        Sort.Order secondarySort = ascending ? Sort.Order.asc(secondarySortBy) : Sort.Order.desc(secondarySortBy);

        return PageRequest.of(
            page, size, Sort.by(
                primarySort,
                secondarySort
            )
        );
    }
}
