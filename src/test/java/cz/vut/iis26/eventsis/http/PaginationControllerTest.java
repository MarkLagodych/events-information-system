package cz.vut.iis26.eventsis.http;

import cz.vut.iis26.eventsis.domain.comment.CommentService;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.event.EventService;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationService;
import cz.vut.iis26.eventsis.domain.review.ReviewService;
import cz.vut.iis26.eventsis.domain.venue.VenueService;
import cz.vut.iis26.eventsis.http.comment.CommentController;
import cz.vut.iis26.eventsis.http.comment.mapper.CommentPresentationMapperImpl;
import cz.vut.iis26.eventsis.http.event.EventController;
import cz.vut.iis26.eventsis.http.event.mapper.EventPresentationMapperImpl;
import cz.vut.iis26.eventsis.http.event_registration.EventRegistrationController;
import cz.vut.iis26.eventsis.http.event_registration.mapper.EventRegistrationPresentationMapperImpl;
import cz.vut.iis26.eventsis.http.review.ReviewController;
import cz.vut.iis26.eventsis.http.review.mapper.ReviewPresentationMapperImpl;
import cz.vut.iis26.eventsis.http.venue.VenueController;
import cz.vut.iis26.eventsis.http.venue.mapper.VenuePresentationMapperImpl;
import cz.vut.iis26.eventsis.http.shared.errors.CustomResponseEntityExceptionHandler;
import cz.vut.iis26.eventsis.http.shared.errors.ResponseStatusMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PaginationControllerTest {
    private MockMvc mvc;

    private EventService events;
    private VenueService venues;
    private CommentService comments;
    private ReviewService reviews;
    private EventRegistrationService registrations;

    @BeforeEach void init() {
        events = mock(EventService.class);
        venues = mock(VenueService.class);
        comments = mock(CommentService.class);
        reviews = mock(ReviewService.class);
        registrations = mock(EventRegistrationService.class);

        mvc = MockMvcBuilders.standaloneSetup(
                new EventController(
                    events,
                    new EventPresentationMapperImpl()
                ),
                new VenueController(
                    venues,
                    new VenuePresentationMapperImpl()
                ),
                new CommentController(
                    comments,
                    new CommentPresentationMapperImpl()
                ),
                new ReviewController(
                    reviews,
                    new ReviewPresentationMapperImpl()
                ),
                new EventRegistrationController(
                    registrations,
                    new EventRegistrationPresentationMapperImpl()
                )
            )
            .setControllerAdvice(
                new CustomResponseEntityExceptionHandler(
                    new ResponseStatusMapper()
                )
            )
            .build();
    }

    @ParameterizedTest
    @CsvSource({
        "/api/events, title, id",
        "/api/event-requests, title, id",
        "/api/venues, name, id",
        "/api/venue-requests, name, id",
        "/api/events/1/comments, createdAt, id",
        "/api/events/1/reviews, rating, id",
        "/api/event-registrations, event.startsAt, user.login",
        "/api/events/1/registrations, event.startsAt, user.login"
    })
    void defaultPagination(
        String endpoint,
        String primary,
        String secondary
    ) throws Exception {
        Sort sort = secondary.equals("id")
            ? Sort.by(primary, secondary)
            : Sort.by(primary, secondary, "id");

        Pageable pageable = PageRequest.of(0, 20, sort);

        stubPage(endpoint, pageable);

        mvc.perform(get(endpoint))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.content").isArray())
            .andExpect(jsonPath("$.data.details.content").isEmpty())
            .andExpect(jsonPath("$.data.details.number").value(0))
            .andExpect(jsonPath("$.data.details.size").value(20))
            .andExpect(jsonPath("$.data.details.totalElements").value(0))
            .andExpect(jsonPath("$.data.details.totalPages").value(0));

        verifyPage(endpoint, pageable);
    }

    @ParameterizedTest
    @CsvSource({
        "/api/events, startsAt",
        "/api/event-requests, capacity",
        "/api/venues, address",
        "/api/venue-requests, name",
        "/api/events/1/comments, createdAt",
        "/api/events/1/reviews, rating",
        "/api/event-registrations, registeredAt",
        "/api/events/1/registrations, user.login"
    })
    void customPagination(
        String endpoint,
        String primary
    ) throws Exception {
        Pageable pageable = PageRequest.of(
            2, 5,
            Sort.by(Sort.Direction.DESC, primary, "id")
        );

        stubPage(endpoint, pageable);

        mvc.perform(get(endpoint)
                .param("page", "2")
                .param("size", "5")
                .param("primarySortBy", primary)
                .param("secondarySortBy", "id")
                .param("ascending", "false"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.content").isArray())
            .andExpect(jsonPath("$.data.details.number").value(2))
            .andExpect(jsonPath("$.data.details.size").value(5));

        verifyPage(endpoint, pageable);
    }

    @ParameterizedTest
    @CsvSource({
        "page, -1",
        "size, 0",
        "size, -1",
        "size, 101",
        "primarySortBy, invalid",
        "secondarySortBy, invalid",
        "primarySortBy, organizer.passwordHash"
    })
    void invalidPaginationIsRejected(
        String parameter,
        String value
    ) throws Exception {
        mvc.perform(get("/api/events")
                .param(parameter, value))
            .andExpect(status().isBadRequest());

        verifyNoInteractions(events);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "/api/events",
        "/api/event-requests",
        "/api/venues",
        "/api/venue-requests",
        "/api/events/1/comments",
        "/api/events/1/reviews",
        "/api/event-registrations",
        "/api/events/1/registrations"
    })
    void allEndpointsRejectInvalidPage(String endpoint)
        throws Exception {

        mvc.perform(get(endpoint).param("page", "-1"))
            .andExpect(status().isBadRequest());

        verifyNoInteractions(
            events, venues, comments, reviews, registrations
        );
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "/api/events",
        "/api/event-requests",
        "/api/venues",
        "/api/venue-requests",
        "/api/events/1/comments",
        "/api/events/1/reviews",
        "/api/event-registrations",
        "/api/events/1/registrations"
    })
    void allEndpointsRejectOversizedPage(String endpoint)
        throws Exception {

        mvc.perform(get(endpoint).param("size", "101"))
            .andExpect(status().isBadRequest());

        verifyNoInteractions(
            events, venues, comments, reviews, registrations
        );
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "/api/events",
        "/api/event-requests",
        "/api/venues",
        "/api/venue-requests",
        "/api/events/1/comments",
        "/api/events/1/reviews",
        "/api/event-registrations",
        "/api/events/1/registrations"
    })
    void allEndpointsRejectUnsupportedSortField(String endpoint)
        throws Exception {

        mvc.perform(get(endpoint)
                .param("primarySortBy", "invalid"))
            .andExpect(status().isBadRequest());

        verifyNoInteractions(
            events, venues, comments, reviews, registrations
        );
    }

    @ParameterizedTest
    @ValueSource(strings = {"1", "100"})
    void validPageSizeBoundariesAreAccepted(String size)
        throws Exception {

        Pageable pageable = PageRequest.of(
            0,
            Integer.parseInt(size),
            Sort.by("createdAt", "id")
        );

        when(comments.getComments(1L, pageable))
            .thenReturn(Page.empty(pageable));

        mvc.perform(get("/api/events/1/comments")
                .param("size", size))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.size")
                .value(Integer.parseInt(size)));

        verify(comments).getComments(1L, pageable);
    }

    @Test void duplicateSortFieldsAreNotAddedTwice()
        throws Exception {

        Pageable pageable = PageRequest.of(
            0, 20, Sort.by("id")
        );

        when(comments.getComments(1L, pageable))
            .thenReturn(Page.empty(pageable));

        mvc.perform(get("/api/events/1/comments")
                .param("primarySortBy", "id")
                .param("secondarySortBy", "id"))
            .andExpect(status().isOk());

        verify(comments).getComments(1L, pageable);
    }

    @Test void eventRegistrationsAppendIdAsTieBreaker()
        throws Exception {

        Pageable pageable = PageRequest.of(
            0, 20,
            Sort.by("event.startsAt", "user.login", "id")
        );

        when(registrations.getEventRegistrations(1L, pageable))
            .thenReturn(Page.empty(pageable));

        mvc.perform(get("/api/events/1/registrations")
                .param("primarySortBy", "event.startsAt")
                .param("secondarySortBy", "user.login"))
            .andExpect(status().isOk());

        verify(registrations).getEventRegistrations(1L, pageable);
    }

    @Test void eventCategoryFilterIsPassedTogetherWithPageable()
        throws Exception {

        Pageable pageable = PageRequest.of(
            1, 5, Sort.by("title", "id")
        );

        when(events.getAllApproved(3L, pageable))
            .thenReturn(Page.empty(pageable));

        mvc.perform(get("/api/events")
                .param("categoryId", "3")
                .param("page", "1")
                .param("size", "5"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.number").value(1))
            .andExpect(jsonPath("$.data.details.size").value(5));

        verify(events).getAllApproved(3L, pageable);
    }

    @Test void registrationMineFilterIsPassedTogetherWithPageable()
        throws Exception {

        Pageable pageable = PageRequest.of(
            0, 10, Sort.by("registeredAt", "id")
        );

        when(registrations.getUserOrAllEventRegistrations(
            false, pageable
        )).thenReturn(Page.empty(pageable));

        mvc.perform(get("/api/event-registrations")
                .param("mine", "false")
                .param("size", "10")
                .param("primarySortBy", "registeredAt")
                .param("secondarySortBy", "id"))
            .andExpect(status().isOk());

        verify(registrations).getUserOrAllEventRegistrations(
            false, pageable
        );
    }

    @Test void mappingPreservesContentAndPaginationMetadata()
        throws Exception {

        Pageable pageable = PageRequest.of(
            1, 2, Sort.by("createdAt", "id")
        );

        Page<GetCommentModel> result = new PageImpl<>(
            List.of(
                new GetCommentModel(
                    3L,
                    "Third comment",
                    Instant.parse("2026-01-01T10:00:00Z"),
                    1L,
                    OWNER
                ),
                new GetCommentModel(
                    4L,
                    "Fourth comment",
                    Instant.parse("2026-01-01T11:00:00Z"),
                    1L,
                    OWNER
                )
            ),
            pageable,
            5
        );

        when(comments.getComments(1L, pageable))
            .thenReturn(result);

        mvc.perform(get("/api/events/1/comments")
                .param("page", "1")
                .param("size", "2"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.content.length()").value(2))
            .andExpect(jsonPath("$.data.details.content[0].id").value(3))
            .andExpect(jsonPath("$.data.details.content[0].body")
                .value("Third comment"))
            .andExpect(jsonPath("$.data.details.content[1].id").value(4))
            .andExpect(jsonPath("$.data.details.content[1].body")
                .value("Fourth comment"))
            .andExpect(jsonPath("$.data.details.number").value(1))
            .andExpect(jsonPath("$.data.details.size").value(2))
            .andExpect(jsonPath("$.data.details.totalElements").value(5))
            .andExpect(jsonPath("$.data.details.totalPages").value(3))
            .andExpect(jsonPath("$.data.details.numberOfElements").value(2))
            .andExpect(jsonPath("$.data.details.first").value(false))
            .andExpect(jsonPath("$.data.details.last").value(false))
            .andExpect(jsonPath("$.data.details.empty").value(false));

        verify(comments).getComments(1L, pageable);
    }

    @Test void outOfRangePagePreservesMetadata() throws Exception {
        Pageable pageable = PageRequest.of(
            5, 2, Sort.by("createdAt", "id")
        );

        when(comments.getComments(1L, pageable))
            .thenReturn(new PageImpl<>(List.of(), pageable, 3));

        mvc.perform(get("/api/events/1/comments")
                .param("page", "5")
                .param("size", "2"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.content").isEmpty())
            .andExpect(jsonPath("$.data.details.number").value(5))
            .andExpect(jsonPath("$.data.details.size").value(2))
            .andExpect(jsonPath("$.data.details.totalElements").value(3))
            .andExpect(jsonPath("$.data.details.totalPages").value(2))
            .andExpect(jsonPath("$.data.details.numberOfElements").value(0))
            .andExpect(jsonPath("$.data.details.empty").value(true));

        verify(comments).getComments(1L, pageable);
    }

    private void stubPage(String endpoint, Pageable pageable) {
        switch (endpoint) {
            case "/api/events" ->
                when(events.getAllApproved(null, pageable))
                    .thenReturn(Page.empty(pageable));

            case "/api/event-requests" ->
                when(events.getUserOrAll(any(), eq(pageable)))
                    .thenReturn(Page.empty(pageable));

            case "/api/venues" ->
                when(venues.getAllApproved(pageable))
                    .thenReturn(Page.empty(pageable));

            case "/api/venue-requests" ->
                when(venues.getUserOrAll(any(), eq(pageable)))
                    .thenReturn(Page.empty(pageable));

            case "/api/events/1/comments" ->
                when(comments.getComments(1L, pageable))
                    .thenReturn(Page.empty(pageable));

            case "/api/events/1/reviews" ->
                when(reviews.getAllReviews(1L, pageable))
                    .thenReturn(Page.empty(pageable));

            case "/api/event-registrations" ->
                when(registrations.getUserOrAllEventRegistrations(
                    true, pageable
                )).thenReturn(Page.empty(pageable));

            case "/api/events/1/registrations" ->
                when(registrations.getEventRegistrations(1L, pageable))
                    .thenReturn(Page.empty(pageable));

            default -> throw new IllegalArgumentException(
                "Unsupported endpoint: " + endpoint
            );
        }
    }

    private void verifyPage(String endpoint, Pageable pageable) {
        switch (endpoint) {
            case "/api/events" ->
                verify(events).getAllApproved(null, pageable);

            case "/api/event-requests" ->
                verify(events).getUserOrAll(any(), eq(pageable));

            case "/api/venues" ->
                verify(venues).getAllApproved(pageable);

            case "/api/venue-requests" ->
                verify(venues).getUserOrAll(any(), eq(pageable));

            case "/api/events/1/comments" ->
                verify(comments).getComments(1L, pageable);

            case "/api/events/1/reviews" ->
                verify(reviews).getAllReviews(1L, pageable);

            case "/api/event-registrations" ->
                verify(registrations).getUserOrAllEventRegistrations(
                    true, pageable
                );

            case "/api/events/1/registrations" ->
                verify(registrations).getEventRegistrations(
                    1L, pageable
                );

            default -> throw new IllegalArgumentException(
                "Unsupported endpoint: " + endpoint
            );
        }
    }
    @Test void averageRatingEndpointReturnsGlobalAverage() throws Exception {
        when(reviews.getAverageRating(1L)).thenReturn(4.25);
        mvc.perform(get("/api/events/1/reviews/average"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.averageRating").value(4.25));
        verify(reviews).getAverageRating(1L);
        verify(reviews, never()).getAllReviews(anyLong(), any());
    }

    @Test void pendingPaymentsEndpointUsesServerPagination() throws Exception {
        Pageable pageable = PageRequest.of(1, 10, Sort.by("id"));
        when(registrations.getPendingPayments(pageable)).thenReturn(Page.empty(pageable));
        mvc.perform(get("/api/event-registrations/pending-payments")
                .param("page", "1").param("size", "10"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.number").value(1))
            .andExpect(jsonPath("$.data.details.totalElements").value(0));
        verify(registrations).getPendingPayments(pageable);
    }
}
