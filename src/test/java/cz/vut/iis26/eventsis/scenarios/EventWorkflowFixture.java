package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.*;
import cz.vut.iis26.eventsis.domain.comment.*;
import cz.vut.iis26.eventsis.domain.comment.args.*;
import cz.vut.iis26.eventsis.domain.comment.mapper.CommentDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.event.*;
import cz.vut.iis26.eventsis.domain.event.args.*;
import cz.vut.iis26.eventsis.domain.event.mapper.EventDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.event_registration.*;
import cz.vut.iis26.eventsis.domain.event_registration.args.*;
import cz.vut.iis26.eventsis.domain.event_registration.mapper.EventRegistrationDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.review.*;
import cz.vut.iis26.eventsis.domain.review.args.*;
import cz.vut.iis26.eventsis.domain.review.mapper.ReviewDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.shared.enums.*;
import cz.vut.iis26.eventsis.domain.venue.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Stateful domain scenario fixture: production services and mappers,
 * mocked repository PORTS.
 * Maps emulate repository state so multiple calls in one test
 * observe previous changes.
 * Pagination is simulated in memory, preserving insertion order.
 * This is NOT a JPA, HTTP, transaction, lock or Spring method-security
 * integration test.
 */
final class EventWorkflowFixture {
    static final UUID MODERATOR =
        UUID.fromString("00000000-0000-0000-0000-000000000104");

    static final UUID PARTICIPANT_2 =
        UUID.fromString("00000000-0000-0000-0000-000000000105");

    final Map<Long, GetEventModel> events = new LinkedHashMap<>();
    final Map<Long, GetEventRegistrationModel> registrations = new LinkedHashMap<>();
    final Map<Long, GetCommentModel> comments = new LinkedHashMap<>();
    final Map<Long, GetReviewModel> reviews = new LinkedHashMap<>();
    final Map<Long, CategoryModel> categories = new LinkedHashMap<>();
    final Map<Long, VenueModel> venues = new LinkedHashMap<>();

    private long nextEventId = 1L;
    private long nextRegistrationId = 10L;
    private long nextCommentId = 100L;
    private long nextReviewId = 200L;

    UUID actor = OWNER;
    UserRole role = UserRole.USER;

    final CurrentUser currentUser = new CurrentUser() {
        @Override public UUID getId() {
            return actor;
        }

        @Override public UUID getSessionId() {
            return UUID.randomUUID();
        }

        @Override public boolean hasAnyRole(UserRole... roles) {
            for (UserRole requested : roles) {
                if (requested == role) {
                    return true;
                }
            }

            return false;
        }
    };

    final EventRepository eventRepo = mock(EventRepository.class);
    final EventRegistrationRepository registrationRepo = mock(EventRegistrationRepository.class);
    final CategoryRepository categoryRepo = mock(CategoryRepository.class);
    final VenueRepository venueRepo = mock(VenueRepository.class);
    final CommentRepository commentRepo = mock(CommentRepository.class);
    final ReviewRepository reviewRepo = mock(ReviewRepository.class);

    final EventService eventService;
    final EventRegistrationService registrationService;
    final EventFeedbackEligibilityService eligibility;
    final CommentService commentService;
    final ReviewService reviewService;

    EventWorkflowFixture() {
        categories.put(3L, new CategoryModel(
            3L, "Education", ApprovalStatus.APPROVED, null, OWNER
        ));

        venues.put(4L, new VenueModel(
            4L, "Hall", "Street 1", null,
            ApprovalStatus.APPROVED, null, OWNER, MODERATOR
        ));

        when(categoryRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(categories.get(i.getArgument(0, Long.class)))
            );

        when(categoryRepo.findAllApproved())
            .thenAnswer(_ -> categories.values().stream()
                .filter(c -> c.getStatus() == ApprovalStatus.APPROVED)
                .toList()
            );

        when(venueRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(venues.get(i.getArgument(0, Long.class)))
            );

        when(eventRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(events.get(i.getArgument(0, Long.class)))
            );

        when(eventRepo.findByIdForUpdate(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(events.get(i.getArgument(0, Long.class)))
            );

        when(eventRepo.findApprovedById(anyLong())).thenAnswer(i -> {
            GetEventModel e = events.get(i.getArgument(0, Long.class));

            return e != null && e.getStatus() == ApprovalStatus.APPROVED
                ? Optional.of(approved(e))
                : Optional.empty();
        });

        when(eventRepo.findAllApproved(any(Pageable.class)))
            .thenAnswer(i -> paginate(
                events.values().stream()
                    .filter(e -> e.getStatus() == ApprovalStatus.APPROVED)
                    .map(this::approved)
                    .toList(),
                i.getArgument(0)
            ));

        when(eventRepo.findAllApprovedByCategoryIds(
            anySet(), any(Pageable.class)
        )).thenAnswer(i -> {
            Set<Long> ids = i.getArgument(0);

            return paginate(
                events.values().stream()
                    .filter(e -> e.getStatus() == ApprovalStatus.APPROVED)
                    .filter(e -> ids.contains(e.getCategoryId()))
                    .map(this::approved)
                    .toList(),
                i.getArgument(1)
            );
        });

        when(eventRepo.findAll(any(Pageable.class)))
            .thenAnswer(i -> paginate(
                new ArrayList<>(events.values()),
                i.getArgument(0)
            ));

        when(eventRepo.findAllByProposedById(
            any(), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            events.values().stream()
                .filter(e -> e.getOrganizerId().equals(i.getArgument(0)))
                .toList(),
            i.getArgument(1)
        ));

        when(eventRepo.findAllByStatus(
            any(ApprovalStatus.class), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            events.values().stream()
                .filter(e -> e.getStatus() == i.getArgument(0))
                .toList(),
            i.getArgument(1)
        ));

        when(eventRepo.findAllByProposedByIdAndStatus(
            any(), any(ApprovalStatus.class), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            events.values().stream()
                .filter(e -> e.getOrganizerId().equals(i.getArgument(0)))
                .filter(e -> e.getStatus() == i.getArgument(1))
                .toList(),
            i.getArgument(2)
        ));

        when(eventRepo.existsByVenueId(anyLong()))
            .thenAnswer(i -> events.values().stream()
                .anyMatch(e -> e.getVenueId().equals(i.getArgument(0)))
            );

        when(eventRepo.existsByCategoryId(anyLong()))
            .thenAnswer(i -> events.values().stream()
                .anyMatch(e -> e.getCategoryId().equals(i.getArgument(0)))
            );

        when(eventRepo.save(any())).thenAnswer(i -> {
            CreateEventRepositoryArgs a = i.getArgument(0);

            long id = nextEventId++;
            List<GetEventFeeModel> fees = new ArrayList<>();
            long feeId = 7L;

            for (CreateEventFeeRepositoryArgs fee : a.getFees()) {
                fees.add(new GetEventFeeModel(
                    feeId++, fee.getName(), fee.getPrice()
                ));
            }

            GetEventModel e = new GetEventModel(
                id,
                a.getTitle(),
                a.getDescription(),
                a.getStartsAt(),
                a.getEndsAt(),
                a.getCapacity(),
                a.isAdvancePaymentRequired(),
                ApprovalStatus.PENDING,
                null,
                fees,
                a.getOrganizerId(),
                a.getCategoryId(),
                a.getVenueId(),
                null
            );

            events.put(id, e);

            return new CreatedEventModel(
                id,
                e.getTitle(),
                e.getDescription(),
                e.getStartsAt(),
                e.getEndsAt(),
                e.getCapacity(),
                e.isAdvancePaymentRequired(),
                e.getStatus(),
                fees.stream()
                    .map(f -> new CreatedEventFeeModel(
                        f.getId(), f.getName(), f.getPrice()
                    ))
                    .toList(),
                e.getOrganizerId(),
                e.getCategoryId(),
                e.getVenueId()
            );
        });

        when(eventRepo.approve(any())).thenAnswer(i -> {
            ApproveEventRepositoryArgs a = i.getArgument(0);
            GetEventModel e = events.get(a.getId());

            GetEventModel changed = copy(
                e,
                e.getTitle(),
                e.getStartsAt(),
                e.getEndsAt(),
                e.getCapacity(),
                e.isAdvancePaymentRequired(),
                ApprovalStatus.APPROVED,
                null,
                e.getFees(),
                a.getReviewedById()
            );

            events.put(e.getId(), changed);

            return approved(changed);
        });

        doAnswer(i -> {
            RejectEventRepositoryArgs a = i.getArgument(0);
            GetEventModel e = events.get(a.getId());

            events.put(e.getId(), copy(
                e,
                e.getTitle(),
                e.getStartsAt(),
                e.getEndsAt(),
                e.getCapacity(),
                e.isAdvancePaymentRequired(),
                ApprovalStatus.REJECTED,
                a.getRejectionReason(),
                e.getFees(),
                a.getReviewedById()
            ));

            return null;
        }).when(eventRepo).reject(any());

        when(eventRepo.patch(any())).thenAnswer(i -> {
            PatchEventRepositoryArgs a = i.getArgument(0);
            GetEventModel e = events.get(a.getId());

            Integer capacity = a.isRemoveCapacity()
                ? null
                : a.getCapacity() != null
                ? a.getCapacity()
                : e.getCapacity();

            boolean advance = a.getAdvancePaymentRequired() != null
                ? a.getAdvancePaymentRequired()
                : e.isAdvancePaymentRequired();

            ApprovalStatus status = a.isResetApproval()
                ? ApprovalStatus.PENDING
                : e.getStatus();

            GetEventModel changed = new GetEventModel(
                e.getId(),
                a.getTitle() != null ? a.getTitle() : e.getTitle(),
                a.getDescription() != null ? a.getDescription() : e.getDescription(),
                a.getStartsAt() != null ? a.getStartsAt() : e.getStartsAt(),
                a.getEndsAt() != null ? a.getEndsAt() : e.getEndsAt(),
                capacity,
                advance,
                status,
                a.isResetApproval() ? null : e.getRejectionReason(),
                e.getFees(),
                e.getOrganizerId(),
                a.getCategoryId() != null ? a.getCategoryId() : e.getCategoryId(),
                a.getVenueId() != null ? a.getVenueId() : e.getVenueId(),
                a.isResetApproval() ? null : e.getReviewedById()
            );

            events.put(e.getId(), changed);

            return new PatchedEventModel(
                changed.getId(),
                changed.getTitle(),
                changed.getDescription(),
                changed.getStartsAt(),
                changed.getEndsAt(),
                changed.getCapacity(),
                changed.isAdvancePaymentRequired(),
                changed.getStatus(),
                changed.getRejectionReason(),
                List.of(),
                changed.getOrganizerId(),
                changed.getCategoryId(),
                changed.getVenueId(),
                changed.getReviewedById()
            );
        });

        doAnswer(i -> {
            events.remove(i.getArgument(0, Long.class));
            return null;
        }).when(eventRepo).removeById(anyLong());

        when(registrationRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(registrations.get(i.getArgument(0, Long.class)))
            );

        when(registrationRepo.findAll(any(Pageable.class)))
            .thenAnswer(i -> paginate(
                new ArrayList<>(registrations.values()),
                i.getArgument(0)
            ));

        when(registrationRepo.existsByUserIdAndEventId(any(), anyLong()))
            .thenAnswer(i -> registrations.values().stream()
                .anyMatch(r ->
                    r.getUserId().equals(i.getArgument(0))
                        && r.getEventId().equals(i.getArgument(1))
                )
            );

        when(registrationRepo.countByEventId(anyLong()))
            .thenAnswer(i -> registrations.values().stream()
                .filter(r -> r.getEventId().equals(i.getArgument(0)))
                .count()
            );

        when(registrationRepo.findAllByEventId(
            anyLong(), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            registrations.values().stream()
                .filter(r -> r.getEventId().equals(i.getArgument(0)))
                .toList(),
            i.getArgument(1)
        ));

        when(registrationRepo.findAllByUserId(
            any(), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            registrations.values().stream()
                .filter(r -> r.getUserId().equals(i.getArgument(0)))
                .toList(),
            i.getArgument(1)
        ));

        when(registrationRepo.save(any())).thenAnswer(i -> {
            CreateEventRegistrationRepositoryArgs a = i.getArgument(0);
            GetEventModel e = events.get(a.getEventId());

            long id = nextRegistrationId++;

            GetEventRegistrationModel r = new GetEventRegistrationModel(
                id,
                Instant.now(),
                null,
                a.getEventFeeId(),
                a.getEventId(),
                a.getUserId(),
                "attendee",
                e.getTitle(),
                e.getStartsAt(),
                e.getEndsAt(),
                "Hall",
                "Street 1"
            );

            registrations.put(id, r);

            return new CreatedEventRegistrationModel(
                id,
                r.getRegisteredAt(),
                null,
                r.getEventFeeId(),
                r.getEventId(),
                r.getUserId()
            );
        });

        when(registrationRepo.confirmPayment(anyLong()))
            .thenAnswer(i -> {
                Long id = i.getArgument(0, Long.class);
                GetEventRegistrationModel r = registrations.get(id);

                GetEventRegistrationModel updated =
                    new GetEventRegistrationModel(
                        r.getId(),
                        r.getRegisteredAt(),
                        Instant.now(),
                        r.getEventFeeId(),
                        r.getEventId(),
                        r.getUserId(),
                        r.getUserLogin(),
                        r.getEventTitle(),
                        r.getStartsAt(),
                        r.getEndsAt(),
                        r.getVenueName(),
                        r.getVenueAddress()
                    );

                registrations.put(id, updated);

                return updated;
            });

        doAnswer(i -> {
            registrations.remove(i.getArgument(0, Long.class));
            return null;
        }).when(registrationRepo).deleteById(anyLong());

        when(commentRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(comments.get(i.getArgument(0, Long.class)))
            );

        when(commentRepo.existsByEventId(anyLong()))
            .thenAnswer(i -> comments.values().stream()
                .anyMatch(c -> c.getEventId().equals(i.getArgument(0)))
            );

        when(commentRepo.findAllByEventId(
            anyLong(), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            comments.values().stream()
                .filter(c -> c.getEventId().equals(i.getArgument(0)))
                .toList(),
            i.getArgument(1)
        ));

        when(commentRepo.save(any())).thenAnswer(i -> {
            CreateCommentRepositoryArgs a = i.getArgument(0);
            long id = nextCommentId++;

            GetCommentModel c = new GetCommentModel(
                id, a.getBody(), Instant.now(),
                a.getEventId(), a.getAuthorId()
            );

            comments.put(id, c);

            return new CreatedCommentModel(
                id, c.getBody(), c.getCreatedAt(),
                c.getEventId(), c.getAuthorId()
            );
        });

        when(commentRepo.patch(any())).thenAnswer(i -> {
            PatchCommentRepositoryArgs a = i.getArgument(0);
            GetCommentModel c = comments.get(a.getId());

            GetCommentModel updated = new GetCommentModel(
                c.getId(),
                a.getBody(),
                c.getCreatedAt(),
                c.getEventId(),
                c.getAuthorId()
            );

            comments.put(c.getId(), updated);

            return new PatchedCommentModel(
                updated.getId(),
                updated.getBody(),
                updated.getCreatedAt(),
                updated.getEventId(),
                updated.getAuthorId()
            );
        });

        doAnswer(i -> {
            comments.remove(i.getArgument(0, Long.class));
            return null;
        }).when(commentRepo).removeById(anyLong());

        when(reviewRepo.findById(anyLong()))
            .thenAnswer(i ->
                Optional.ofNullable(reviews.get(i.getArgument(0, Long.class)))
            );

        when(reviewRepo.existsByEventId(anyLong()))
            .thenAnswer(i -> reviews.values().stream()
                .anyMatch(r -> r.getEventId().equals(i.getArgument(0)))
            );

        when(reviewRepo.existsByAuthorIdAndEventId(any(), anyLong()))
            .thenAnswer(i -> reviews.values().stream()
                .anyMatch(r ->
                    r.getAuthorId().equals(i.getArgument(0))
                        && r.getEventId().equals(i.getArgument(1))
                )
            );

        when(reviewRepo.findByEventId(
            anyLong(), any(Pageable.class)
        )).thenAnswer(i -> paginate(
            reviews.values().stream()
                .filter(r -> r.getEventId().equals(i.getArgument(0)))
                .toList(),
            i.getArgument(1)
        ));

        when(reviewRepo.save(any())).thenAnswer(i -> {
            CreateReviewRepositoryArgs a = i.getArgument(0);
            long id = nextReviewId++;

            GetReviewModel r = new GetReviewModel(
                id, a.getRating(), a.getEventId(), a.getAuthorId()
            );

            reviews.put(id, r);

            return new CreatedReviewModel(
                id, r.getRating(), r.getEventId(), r.getAuthorId()
            );
        });

        when(reviewRepo.patch(any())).thenAnswer(i -> {
            PatchReviewRepositoryArgs a = i.getArgument(0);
            GetReviewModel r = reviews.get(a.getId());

            GetReviewModel updated = new GetReviewModel(
                r.getId(),
                a.getRating(),
                r.getEventId(),
                r.getAuthorId()
            );

            reviews.put(r.getId(), updated);

            return new PatchedReviewModel(
                updated.getId(),
                updated.getRating(),
                updated.getEventId(),
                updated.getAuthorId()
            );
        });

        doAnswer(i -> {
            reviews.remove(i.getArgument(0, Long.class));
            return null;
        }).when(reviewRepo).removeById(anyLong());

        eventService = new EventService(
            eventRepo,
            new EventDomainMapperImpl(),
            currentUser,
            registrationRepo,
            categoryRepo,
            venueRepo,
            commentRepo,
            reviewRepo
        );

        registrationService = new EventRegistrationService(
            registrationRepo,
            new EventRegistrationDomainMapperImpl(),
            currentUser,
            eventRepo
        );

        eligibility = new EventFeedbackEligibilityService(eventRepo);

        commentService = new CommentService(
            commentRepo,
            new CommentDomainMapperImpl(),
            currentUser,
            eligibility
        );

        reviewService = new ReviewService(
            reviewRepo,
            new ReviewDomainMapperImpl(),
            currentUser,
            eligibility
        );
    }

    private static <T> Page<T> paginate(
        List<T> content,
        Pageable pageable
    ) {
        if (pageable.isUnpaged()) {
            return new PageImpl<>(content);
        }

        int from = (int) Math.min(
            pageable.getOffset(),
            content.size()
        );

        int to = from + Math.min(
            pageable.getPageSize(),
            content.size() - from
        );

        return new PageImpl<>(
            content.subList(from, to),
            pageable,
            content.size()
        );
    }

    void as(UUID id, UserRole newRole) {
        actor = id;
        role = newRole;
    }

    void asOrganizer() {
        as(OWNER, UserRole.USER);
    }

    void asModerator() {
        as(MODERATOR, UserRole.MODERATOR);
    }

    void asAdmin() {
        as(ADMIN, UserRole.ADMIN);
    }

    void asAttendee() {
        as(OTHER, UserRole.USER);
    }

    CreatedEventModel create(Integer capacity, boolean paid) {
        asOrganizer();

        Instant startsAt = Instant.now().plusSeconds(86_400 * 10);

        List<CreateEventFeeArgs> fees = paid
            ? List.of(new CreateEventFeeArgs(
            "Regular", new BigDecimal("10")
        ))
            : null;

        return eventService.createEventTicket(new CreateEventArgs(
            "Lecture",
            "Description",
            startsAt,
            startsAt.plusSeconds(7200),
            capacity,
            paid,
            fees,
            3L,
            4L
        ));
    }

    void approve(Long id) {
        asModerator();
        eventService.approveEvent(id);
    }

    CreatedEventRegistrationModel register(
        Long eventId,
        Long feeId,
        UUID attendee
    ) {
        as(attendee, UserRole.USER);

        return registrationService.saveEventRegistration(
            new CreateEventRegistrationArgs(eventId, feeId)
        );
    }

    void finish(Long id) {
        GetEventModel e = events.get(id);
        Instant start = Instant.now().minusSeconds(7200);

        events.put(id, copy(
            e,
            e.getTitle(),
            start,
            start.plusSeconds(3600),
            e.getCapacity(),
            e.isAdvancePaymentRequired(),
            e.getStatus(),
            e.getRejectionReason(),
            e.getFees(),
            e.getReviewedById()
        ));
    }

    void seedFinishedApproved() {
        var e = create(10, false);
        approve(e.getId());
        finish(e.getId());
    }

    private ApprovedEventModel approved(GetEventModel e) {
        List<ApprovedEventFeeModel> fees = e.getFees().stream()
            .map(f -> new ApprovedEventFeeModel(
                f.getId(), f.getName(), f.getPrice()
            ))
            .toList();

        return new ApprovedEventModel(
            e.getId(),
            e.getTitle(),
            e.getDescription(),
            e.getStartsAt(),
            e.getEndsAt(),
            e.getCapacity(),
            e.isAdvancePaymentRequired(),
            e.getStatus(),
            fees,
            e.getOrganizerId(),
            e.getCategoryId(),
            e.getVenueId()
        );
    }

    private GetEventModel copy(
        GetEventModel e,
        String title,
        Instant start,
        Instant end,
        Integer capacity,
        boolean advance,
        ApprovalStatus status,
        String reason,
        List<GetEventFeeModel> fees,
        UUID reviewer
    ) {
        return new GetEventModel(
            e.getId(),
            title,
            e.getDescription(),
            start,
            end,
            capacity,
            advance,
            status,
            reason,
            fees,
            e.getOrganizerId(),
            e.getCategoryId(),
            e.getVenueId(),
            reviewer
        );
    }
}
