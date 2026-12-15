package cz.vut.iis26.eventsis.http.review;

import cz.vut.iis26.eventsis.domain.review.ReviewService;
import cz.vut.iis26.eventsis.domain.review.args.CreateReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewArgs;
import cz.vut.iis26.eventsis.http.review.dto.request.CreateReviewRequestDto;
import cz.vut.iis26.eventsis.http.review.dto.request.PatchReviewRequestDto;
import cz.vut.iis26.eventsis.http.review.dto.response.CreatedReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.GetAverageReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.GetReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.PatchedReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.mapper.ReviewPresentationMapper;
import cz.vut.iis26.eventsis.http.shared.HttpUtils;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ReviewController {

    private final ReviewService service;
    private final ReviewPresentationMapper mapper;

    public ReviewController(
        ReviewService service,
        ReviewPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/events/{eventId}/reviews")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllReviews(
        @PathVariable("eventId") Long eventId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "rating") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "rating"
        );

        Page<GetReviewResponseDto> response =
            mapper.toGetResponseList(service.getAllReviews(eventId, pageable));

        return new GlobalOkDto(
            "Reviews retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/events/{eventId}/reviews/average")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAverageRating(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "Average rating retrieved successfully",
            new GetAverageReviewResponseDto(service.getAverageRating(eventId)),
            request.getRequestURI()
        );
    }

    @PostMapping("/events/{eventId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createReview(
        @Valid @RequestBody CreateReviewRequestDto dto,
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        CreatedReviewResponseDto response =
            mapper.toCreateResponse(service.createReview(
                new CreateReviewArgs(dto.getRating(), eventId)
            ));

        return new GlobalCreatedDto(
            "Review created successfully",
            response,
            request.getRequestURI()
        );
    }

    @PatchMapping("/reviews/{reviewId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateReview(
        @Valid @RequestBody PatchReviewRequestDto dto,
        @PathVariable("reviewId") Long reviewId,
        HttpServletRequest request
    ) {
        PatchedReviewResponseDto response =
            mapper.toPatchResponse(service.patchReview(
                new PatchReviewArgs(reviewId, dto.getRating())
            ));

        return new GlobalOkDto(
            "Review updated successfully",
            response,
            request.getRequestURI()
        );
    }

    @DeleteMapping("/reviews/{reviewId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(
        @PathVariable("reviewId") Long reviewId
    ) {
        service.deleteReview(reviewId);
    }
}
