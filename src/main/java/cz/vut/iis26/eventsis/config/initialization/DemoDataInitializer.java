
package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Component
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
public class DemoDataInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    public DemoDataInitializer(
        JdbcTemplate jdbc,
        PasswordEncoder passwordEncoder,
        Environment environment
    ) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.environment = environment;
    }

    @Override
    @Transactional
    public void run(@NonNull ApplicationArguments args) {
        String password = setting("DEMO_USER_PASSWORD", "DemoPass2026!");
        int passwordBytes = password.getBytes(StandardCharsets.UTF_8).length;

        if (passwordBytes < 8 || passwordBytes > 72) {
            throw new IllegalStateException(
                "DEMO_USER_PASSWORD must contain 8 to 72 UTF-8 bytes."
            );
        }

        UUID moderator = ensureUser(
            setting("DEMO_MODERATOR_LOGIN", "demo_moderator"),
            setting("DEMO_MODERATOR_EMAIL", "demo_moderator@example.invalid"),
            UserRole.MODERATOR,
            password
        );

        UUID organizer = ensureUser(
            setting("DEMO_ORGANIZER_LOGIN", "demo_organizer"),
            setting("DEMO_ORGANIZER_EMAIL", "demo_organizer@example.invalid"),
            UserRole.USER,
            password
        );

        UUID attendee = ensureUser(
            setting("DEMO_ATTENDEE_LOGIN", "demo_attendee"),
            setting("DEMO_ATTENDEE_EMAIL", "demo_attendee@example.invalid"),
            UserRole.USER,
            password
        );

        UUID attendee2 = ensureUser(
            setting("DEMO_ATTENDEE2_LOGIN", "demo_attendee2"),
            setting("DEMO_ATTENDEE2_EMAIL", "demo_attendee2@example.invalid"),
            UserRole.USER,
            password
        );

        long rootCategoryId = ensureCategory(
            setting("DEMO_ROOT_CATEGORY_NAME", "IIS Demo - Education"),
            null,
            organizer,
            ApprovalStatus.APPROVED,
            moderator
        );

        long childCategoryId = ensureCategory(
            setting("DEMO_CHILD_CATEGORY_NAME", "IIS Demo - Conferences"),
            rootCategoryId,
            organizer,
            ApprovalStatus.APPROVED,
            moderator
        );

        ensureCategory(
            setting("DEMO_PENDING_CATEGORY_NAME", "IIS Demo - Proposed category"),
            rootCategoryId,
            organizer,
            ApprovalStatus.PENDING,
            null
        );

        long venueId = ensureVenue(
            setting("DEMO_VENUE_NAME", "IIS Demo - FIT Brno"),
            setting("DEMO_VENUE_ADDRESS", "Božetěchova 2, Brno"),
            setting("DEMO_VENUE_DESCRIPTION", "University lecture rooms"),
            organizer,
            ApprovalStatus.APPROVED,
            moderator
        );

        ensureVenue(
            setting("DEMO_PENDING_VENUE_NAME", "IIS Demo - Proposed venue"),
            setting("DEMO_PENDING_VENUE_ADDRESS", "Brno, Czech Republic"),
            setting("DEMO_PENDING_VENUE_DESCRIPTION", "Venue awaiting approval"),
            organizer,
            ApprovalStatus.PENDING,
            null
        );

        Instant now = Instant.now();

        Instant paidStartsAt = now.plus(
            positiveLong("DEMO_PAID_EVENT_DAYS_AHEAD", 45),
            ChronoUnit.DAYS
        );

        Instant paidEndsAt = paidStartsAt.plus(
            positiveLong("DEMO_PAID_EVENT_DURATION_HOURS", 6),
            ChronoUnit.HOURS
        );

        boolean advancePaymentRequired = boolSetting(
            "DEMO_PAID_EVENT_ADVANCE_PAYMENT_REQUIRED",
            true
        );

        long paidEventId = ensureEvent(
            setting("DEMO_PAID_EVENT_TITLE", "IIS Demo - Java conference"),
            setting(
                "DEMO_PAID_EVENT_DESCRIPTION",
                "Conference about Java and Spring"
            ),
            paidStartsAt,
            paidEndsAt,
            capacitySetting("DEMO_PAID_EVENT_CAPACITY", 25),
            advancePaymentRequired,
            childCategoryId,
            venueId,
            organizer,
            ApprovalStatus.APPROVED,
            moderator
        );

        long feeId = ensureFee(
            paidEventId,
            setting("DEMO_PAID_EVENT_FEE_NAME", "Standard"),
            priceSetting("DEMO_PAID_EVENT_FEE_PRICE", "199.00")
        );

        ensureRegistration(
            paidEventId,
            feeId,
            attendee,
            advancePaymentRequired &&
                boolSetting("DEMO_FIRST_REGISTRATION_PAID", true)
        );

        ensureRegistration(
            paidEventId,
            feeId,
            attendee2,
            advancePaymentRequired &&
                boolSetting("DEMO_SECOND_REGISTRATION_PAID", false)
        );

        Instant pastStartsAt = now.minus(
            positiveLong("DEMO_PAST_EVENT_DAYS_AGO", 7),
            ChronoUnit.DAYS
        );

        Instant pastEndsAt = pastStartsAt.plus(
            positiveLong("DEMO_PAST_EVENT_DURATION_HOURS", 3),
            ChronoUnit.HOURS
        );

        if (!pastEndsAt.isBefore(now)) {
            throw new IllegalStateException(
                "The demo past event must end before the current time."
            );
        }

        long pastEventId = ensureEvent(
            setting("DEMO_PAST_EVENT_TITLE", "IIS Demo - Past workshop"),
            setting(
                "DEMO_PAST_EVENT_DESCRIPTION",
                "Completed workshop for reviews"
            ),
            pastStartsAt,
            pastEndsAt,
            capacitySetting("DEMO_PAST_EVENT_CAPACITY", null),
            false,
            rootCategoryId,
            venueId,
            organizer,
            ApprovalStatus.APPROVED,
            moderator
        );

        ensureComment(
            pastEventId,
            attendee,
            setting("DEMO_COMMENT_BODY", "Very useful workshop.")
        );

        ensureReview(
            pastEventId,
            attendee,
            ratingSetting("DEMO_FIRST_REVIEW_RATING", 5)
        );

        ensureReview(
            pastEventId,
            attendee2,
            ratingSetting("DEMO_SECOND_REVIEW_RATING", 4)
        );

        Instant pendingStartsAt = now.plus(
            positiveLong("DEMO_PENDING_EVENT_DAYS_AHEAD", 55),
            ChronoUnit.DAYS
        );

        ensureEvent(
            setting("DEMO_PENDING_EVENT_TITLE", "IIS Demo - Proposed event"),
            setting(
                "DEMO_PENDING_EVENT_DESCRIPTION",
                "Event awaiting moderation"
            ),
            pendingStartsAt,
            pendingStartsAt.plus(
                positiveLong("DEMO_PENDING_EVENT_DURATION_HOURS", 2),
                ChronoUnit.HOURS
            ),
            capacitySetting("DEMO_PENDING_EVENT_CAPACITY", 15),
            false,
            childCategoryId,
            venueId,
            organizer,
            ApprovalStatus.PENDING,
            null
        );
    }

    private UUID ensureUser(
        String login,
        String email,
        UserRole role,
        String password
    ) {
        List<UUID> existing = jdbc.queryForList(
            "SELECT id FROM user_entity WHERE login = ?",
            UUID.class,
            login
        );

        if (!existing.isEmpty()) {
            return existing.getFirst();
        }

        UUID id = UUID.randomUUID();

        jdbc.update("""
            INSERT INTO user_entity
                (id, login, email, password_hash, role, active)
            VALUES (?, ?, ?, ?, ?, true)
            """,
            id,
            login,
            email,
            passwordEncoder.encode(password),
            role.name()
        );

        return id;
    }

    private long ensureCategory(
        String name,
        Long parentId,
        UUID author,
        ApprovalStatus status,
        UUID reviewer
    ) {
        Long existing = findId(
            "SELECT id FROM category_entity WHERE name = ? AND proposed_by_id = ?",
            name,
            author
        );

        if (existing != null) {
            return existing;
        }

        return insertReturningId("""
            INSERT INTO category_entity
                (name, parent_id, proposed_by_id, status, reviewed_by_id)
            VALUES (?, ?, ?, ?, ?) RETURNING id
            """,
            name,
            parentId,
            author,
            status.name(),
            reviewer
        );
    }

    private long ensureVenue(
        String name,
        String address,
        String description,
        UUID author,
        ApprovalStatus status,
        UUID reviewer
    ) {
        Long existing = findId(
            "SELECT id FROM venue_entity WHERE name = ? AND proposed_by_id = ?",
            name,
            author
        );

        if (existing != null) {
            return existing;
        }

        return insertReturningId("""
            INSERT INTO venue_entity
                (name, address, description, proposed_by_id, status, reviewed_by_id)
            VALUES (?, ?, ?, ?, ?, ?) RETURNING id
            """,
            name,
            address,
            description,
            author,
            status.name(),
            reviewer
        );
    }

    private long ensureEvent(
        String title,
        String description,
        Instant startsAt,
        Instant endsAt,
        Integer capacity,
        boolean advancePaymentRequired,
        long categoryId,
        long venueId,
        UUID organizer,
        ApprovalStatus status,
        UUID reviewer
    ) {
        Long existing = findId(
            "SELECT id FROM event_entity WHERE title = ? AND organizer_id = ?",
            title,
            organizer
        );

        if (existing != null) {
            return existing;
        }

        return insertReturningId("""
            INSERT INTO event_entity
                (title, description, starts_at, ends_at, capacity,
                 advance_payment_required, category_id, venue_id,
                 organizer_id, status, reviewed_by_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id
            """,
            title,
            description,
            utc(startsAt),
            utc(endsAt),
            capacity,
            advancePaymentRequired,
            categoryId,
            venueId,
            organizer,
            status.name(),
            reviewer
        );
    }

    private long ensureFee(
        long eventId,
        String name,
        BigDecimal price
    ) {
        Long existing = findId(
            "SELECT id FROM event_fee_entity WHERE event_id = ? AND name = ?",
            eventId,
            name
        );

        if (existing != null) {
            return existing;
        }

        return insertReturningId("""
            INSERT INTO event_fee_entity (event_id, name, price)
            VALUES (?, ?, ?) RETURNING id
            """,
            eventId,
            name,
            price
        );
    }

    private void ensureRegistration(
        long eventId,
        Long feeId,
        UUID userId,
        boolean paid
    ) {
        if (exists("""
            SELECT EXISTS (
                SELECT 1 FROM event_registration_entity
                WHERE event_id = ? AND user_id = ?
            )
            """,
            eventId,
            userId
        )) {
            return;
        }

        jdbc.update("""
            INSERT INTO event_registration_entity
                (event_id, event_fee_id, user_id,
                 registered_at, payment_confirmed_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            eventId,
            feeId,
            userId,
            utc(Instant.now()),
            paid ? utc(Instant.now()) : null
        );
    }

    private void ensureComment(
        long eventId,
        UUID authorId,
        String body
    ) {
        if (exists("""
            SELECT EXISTS (
                SELECT 1 FROM comment_entity
                WHERE event_id = ? AND author_id = ? AND body = ?
            )
            """,
            eventId,
            authorId,
            body
        )) {
            return;
        }

        jdbc.update("""
            INSERT INTO comment_entity
                (event_id, author_id, body, created_at)
            VALUES (?, ?, ?, ?)
            """,
            eventId,
            authorId,
            body,
            utc(Instant.now())
        );
    }

    private void ensureReview(
        long eventId,
        UUID authorId,
        int rating
    ) {
        if (exists("""
            SELECT EXISTS (
                SELECT 1 FROM review_entity
                WHERE event_id = ? AND author_id = ?
            )
            """,
            eventId,
            authorId
        )) {
            return;
        }

        jdbc.update("""
            INSERT INTO review_entity
                (event_id, author_id, rating)
            VALUES (?, ?, ?)
            """,
            eventId,
            authorId,
            rating
        );
    }

    private long insertReturningId(
        String sql,
        Object... params
    ) {
        Long id = jdbc.queryForObject(
            sql,
            Long.class,
            params
        );

        if (id == null) {
            throw new IllegalStateException(
                "INSERT did not return an ID."
            );
        }

        return id;
    }

    private Long findId(
        String sql,
        Object... params
    ) {
        List<Long> ids = jdbc.queryForList(
            sql,
            Long.class,
            params
        );

        return ids.isEmpty() ? null : ids.getFirst();
    }

    private boolean exists(
        String sql,
        Object... params
    ) {
        return Boolean.TRUE.equals(
            jdbc.queryForObject(
                sql,
                Boolean.class,
                params
            )
        );
    }

    private String setting(
        String name,
        String defaultValue
    ) {
        String value = environment.getProperty(name);

        return value == null || value.isBlank()
            ? defaultValue
            : value;
    }

    private long positiveLong(
        String name,
        long defaultValue
    ) {
        String value = setting(
            name,
            Long.toString(defaultValue)
        );

        try {
            long parsed = Long.parseLong(value);

            if (parsed > 0) {
                return parsed;
            }
        } catch (NumberFormatException ignored) {
            // Invalid values are rejected below.
        }

        throw new IllegalStateException(
            name + " must be a positive integer."
        );
    }

    private Integer capacitySetting(
        String name,
        Integer defaultValue
    ) {
        String fallback = defaultValue == null
            ? "unlimited"
            : defaultValue.toString();

        String value = setting(name, fallback);

        if ("unlimited".equalsIgnoreCase(value)) {
            return null;
        }

        long capacity = positiveLongValue(name, value);

        if (capacity > Integer.MAX_VALUE) {
            throw new IllegalStateException(
                name + " must fit into a 32-bit integer."
            );
        }

        return (int) capacity;
    }

    private long positiveLongValue(
        String name,
        String value
    ) {
        try {
            long parsed = Long.parseLong(value);

            if (parsed > 0) {
                return parsed;
            }
        } catch (NumberFormatException ignored) {
            // Invalid values are rejected below.
        }

        throw new IllegalStateException(
            name + " must be a positive integer."
        );
    }

    private BigDecimal priceSetting(
        String name,
        String defaultValue
    ) {
        String value = setting(name, defaultValue);

        try {
            BigDecimal price = new BigDecimal(value);

            if (price.signum() >= 0 && price.scale() <= 2) {
                return price;
            }
        } catch (NumberFormatException ignored) {
            // Invalid values are rejected below.
        }

        throw new IllegalStateException(
            name + " must be a non-negative decimal number " +
                "with at most two decimal places."
        );
    }

    private int ratingSetting(
        String name,
        int defaultValue
    ) {
        String value = setting(
            name,
            Integer.toString(defaultValue)
        );

        try {
            int rating = Integer.parseInt(value);

            if (rating >= 1 && rating <= 5) {
                return rating;
            }
        } catch (NumberFormatException ignored) {
            // Invalid values are rejected below.
        }

        throw new IllegalStateException(
            name + " must be between 1 and 5."
        );
    }

    private boolean boolSetting(
        String name,
        boolean defaultValue
    ) {
        String value = setting(
            name,
            Boolean.toString(defaultValue)
        );

        if ("true".equalsIgnoreCase(value)) {
            return true;
        }

        if ("false".equalsIgnoreCase(value)) {
            return false;
        }

        throw new IllegalStateException(
            name + " must be true or false."
        );
    }

    private OffsetDateTime utc(Instant instant) {
        return OffsetDateTime.ofInstant(
            instant,
            ZoneOffset.UTC
        );
    }
}
