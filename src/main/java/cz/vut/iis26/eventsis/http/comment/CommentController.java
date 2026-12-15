package cz.vut.iis26.eventsis.http.comment;

import cz.vut.iis26.eventsis.domain.comment.CommentService;
import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentArgs;
import cz.vut.iis26.eventsis.http.comment.dto.request.CreateCommentRequestDto;
import cz.vut.iis26.eventsis.http.comment.dto.request.PatchCommentRequestDto;
import cz.vut.iis26.eventsis.http.comment.dto.request.PatchedCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.response.CreatedCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.response.GetCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.mapper.CommentPresentationMapper;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CommentController {

    private final CommentService service;
    private final CommentPresentationMapper mapper;

    public CommentController(
        CommentService service,
        CommentPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/events/{eventId}/comments")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getComments(
        @PathVariable("eventId") Long eventId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        // TODO: test pagination
        Sort.Order primarySort = ascending ? Sort.Order.asc(primarySortBy) : Sort.Order.desc(primarySortBy);
        Sort.Order secondarySort = ascending ? Sort.Order.asc(secondarySortBy) : Sort.Order.desc(secondarySortBy);

        Pageable pageable = PageRequest.of(
            page, size, Sort.by(
                primarySort,
                secondarySort
            )
        );

        Page<GetCommentResponseDto> response =
            mapper.toGetResponseList(service.getComments(eventId, pageable));

        return new GlobalOkDto(
            "Comments retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/events/{eventId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createComment(
        @Valid @RequestBody CreateCommentRequestDto dto,
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        CreatedCommentResponseDto response =
            mapper.toCreateResponse(service.createComment(
                new CreateCommentArgs(dto.getBody(), eventId)
            ));

        return new GlobalCreatedDto(
            "Comment created successfully",
            response,
            request.getRequestURI()
        );
    }

    @PatchMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateComment(
        @Valid @RequestBody PatchCommentRequestDto dto,
        @PathVariable("commentId") Long commentId,
        HttpServletRequest request
    ) {
        PatchedCommentResponseDto response =
            mapper.toPatchResponse(service.patchComment(
                new PatchCommentArgs(commentId, dto.getBody())
            ));

        return new GlobalOkDto(
            "Comment updated successfully",
            response,
            request.getRequestURI()
        );
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(
        @PathVariable("commentId") Long commentId
    ) {
        service.removeComment(commentId);
    }
}
