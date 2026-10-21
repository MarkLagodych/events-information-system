package cz.vut.iis26.eventsis.http.comment;

import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CommentController {

    // TODO: GET /api/events/{eventId}/comments
    @GetMapping("/events/{eventId}/comments")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getComments(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/events/{eventId}/comments
    @PostMapping("/events/{eventId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createComment(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: PATCH /api/comments/{commentId}
    @PatchMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateComment(
        @PathVariable("commentId") Long commentId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: DELETE /api/comments/{commentId}
    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(
        @PathVariable("commentId") Long commentId,
        HttpServletRequest request
    ) {
    }
}
