package cz.vut.iis26.eventsis.http.comment.mapper;

import cz.vut.iis26.eventsis.domain.comment.CreatedCommentModel;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.comment.PatchedCommentModel;
import cz.vut.iis26.eventsis.http.comment.dto.response.CreatedCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.response.GetCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.request.PatchedCommentResponseDto;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CommentPresentationMapperImpl
    implements CommentPresentationMapper {

    @Override
    public GetCommentResponseDto toGetResponse(GetCommentModel model) {
        return new GetCommentResponseDto(
            model.getId(),
            model.getBody(),
            model.getCreatedAt(),
            model.getEventId(),
            model.getAuthorId()
        );
    }

    @Override
    public List<GetCommentResponseDto> toGetResponseList(
        List<GetCommentModel> models
    ) {
        return models
            .stream()
            .map(this::toGetResponse)
            .toList();
    }

    @Override
    public CreatedCommentResponseDto toCreateResponse(CreatedCommentModel model) {
        return new CreatedCommentResponseDto(
            model.getId(),
            model.getBody(),
            model.getCreatedAt(),
            model.getEventId(),
            model.getAuthorId()
        );
    }

    @Override
    public PatchedCommentResponseDto toPatchResponse(PatchedCommentModel model) {
        return new PatchedCommentResponseDto(
            model.getId(),
            model.getBody(),
            model.getCreatedAt(),
            model.getEventId(),
            model.getAuthorId()
        );
    }
}
