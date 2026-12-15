package cz.vut.iis26.eventsis.http.shared;

import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public final class HttpUtils {

    private static final int MAX_PAGE_SIZE = 100;

    private HttpUtils() {
    }

    public static Pageable createPageable(
        int page,
        int size,
        String primarySortBy,
        String secondarySortBy,
        boolean ascending,
        String... allowedSortFields
    ) {
        if (page < 0) {
            throw new IllegalFieldValueException(
                "Page must not be negative."
            );
        }

        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new IllegalFieldValueException(
                "Page size must be between 1 and "
                    + MAX_PAGE_SIZE + "."
            );
        }

        if ((long) page * size > Integer.MAX_VALUE) {
            throw new IllegalFieldValueException(
                "Page offset exceeds the maximum supported value."
            );
        }

        Set<String> allowedFields = Set.of(allowedSortFields);

        if (!allowedFields.contains(primarySortBy)) {
            throw new IllegalFieldValueException(
                "Invalid primary sort field: '" + primarySortBy + "'."
            );
        }

        if (!allowedFields.contains(secondarySortBy)) {
            throw new IllegalFieldValueException(
                "Invalid secondary sort field: '" + secondarySortBy + "'."
            );
        }

        Sort.Direction direction = ascending
            ? Sort.Direction.ASC
            : Sort.Direction.DESC;

        List<Sort.Order> orders = new ArrayList<>();

        orders.add(new Sort.Order(direction, primarySortBy));

        if (!primarySortBy.equals(secondarySortBy)) {
            orders.add(new Sort.Order(direction, secondarySortBy));
        }

        if (!primarySortBy.equals("id")
            && !secondarySortBy.equals("id")) {
            orders.add(new Sort.Order(direction, "id"));
        }

        return PageRequest.of(page, size, Sort.by(orders));
    }
}
