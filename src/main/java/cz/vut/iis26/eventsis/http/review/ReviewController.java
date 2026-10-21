package cz.vut.iis26.eventsis.http.review;

import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ReviewController {

    // TODO: GET /api/events/{eventId}/reviews
    @GetMapping("/events/{eventId}/reviews")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllReviews(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/events/{eventId}/reviews
    @PostMapping("/events/{eventId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createReview(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: PATCH /api/reviews/{reviewId}
    @PatchMapping("/reviews/{reviewId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateReview(
        @PathVariable("reviewId") Long reviewId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: DELETE /api/reviews/{reviewId}
    @DeleteMapping("/reviews/{reviewId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(
        @PathVariable("reviewId") Long reviewId
    ) {
    }
}
