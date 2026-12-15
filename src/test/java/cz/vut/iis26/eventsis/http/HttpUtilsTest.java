package cz.vut.iis26.eventsis.http;

import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.http.shared.HttpUtils;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import static org.junit.jupiter.api.Assertions.*;

class HttpUtilsTest {

    @Test
    void shouldCreateAscendingPageable() {
        Pageable pageable = HttpUtils.createPageable(
            0, 20, "title", "id", true,
            "title", "id"
        );

        assertEquals(0, pageable.getPageNumber());
        assertEquals(20, pageable.getPageSize());
        assertEquals(0, pageable.getOffset());

        assertEquals(
            Sort.by(Sort.Direction.ASC, "title", "id"),
            pageable.getSort()
        );
    }

    @Test
    void shouldCreateDescendingPageable() {
        Pageable pageable = HttpUtils.createPageable(
            2, 10, "title", "id", false,
            "title", "id"
        );

        assertEquals(2, pageable.getPageNumber());
        assertEquals(10, pageable.getPageSize());
        assertEquals(20, pageable.getOffset());

        assertEquals(
            Sort.by(Sort.Direction.DESC, "title", "id"),
            pageable.getSort()
        );
    }

    @Test
    void shouldAppendIdAsTieBreaker() {
        Pageable pageable = HttpUtils.createPageable(
            0, 20, "event.startsAt", "user.login", true,
            "event.startsAt", "user.login", "id"
        );

        assertEquals(
            Sort.by(
                Sort.Direction.ASC,
                "event.startsAt",
                "user.login",
                "id"
            ),
            pageable.getSort()
        );
    }

    @Test
    void shouldNotDuplicateSortFields() {
        Pageable pageable = HttpUtils.createPageable(
            0, 20, "id", "id", true,
            "id"
        );

        assertEquals(
            Sort.by(Sort.Direction.ASC, "id"),
            pageable.getSort()
        );
    }

    @Test
    void shouldRejectOffsetOverflow() {
        assertThrows(
            IllegalFieldValueException.class,
            () -> HttpUtils.createPageable(
                Integer.MAX_VALUE,
                100,
                "title",
                "id",
                true,
                "title",
                "id"
            )
        );
    }

    @ParameterizedTest
    @CsvSource({
        "-1, 20",
        "0, 0",
        "0, -1",
        "0, 101"
    })
    void shouldRejectInvalidPagination(int page, int size) {
        assertThrows(
            IllegalFieldValueException.class,
            () -> HttpUtils.createPageable(
                page, size, "title", "id", true,
                "title", "id"
            )
        );
    }

    @ParameterizedTest
    @CsvSource({
        "invalid, id",
        "title, invalid",
        "passwordHash, id"
    })
    void shouldRejectUnsupportedSortFields(
        String primary,
        String secondary
    ) {
        assertThrows(
            IllegalFieldValueException.class,
            () -> HttpUtils.createPageable(
                0, 20, primary, secondary, true,
                "title", "id"
            )
        );
    }

    @ParameterizedTest
    @CsvSource({
        "0, 1",
        "0, 100",
        "1, 20"
    })
    void shouldAcceptValidPagination(int page, int size) {
        assertDoesNotThrow(
            () -> HttpUtils.createPageable(
                page, size, "title", "id", true,
                "title", "id"
            )
        );
    }
}
