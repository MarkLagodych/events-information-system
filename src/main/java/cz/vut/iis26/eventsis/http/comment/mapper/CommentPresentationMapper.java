package cz.vut.iis26.eventsis.http.comment.mapper;

import cz.vut.iis26.eventsis.domain.comment.CreatedCommentModel;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.comment.PatchedCommentModel;
import cz.vut.iis26.eventsis.http.comment.dto.request.PatchedCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.response.CreatedCommentResponseDto;
import cz.vut.iis26.eventsis.http.comment.dto.response.GetCommentResponseDto;
import org.springframework.data.domain.Page;

public interface CommentPresentationMapper {

    GetCommentResponseDto toGetResponse(GetCommentModel model);

    Page<GetCommentResponseDto> toGetResponseList(Page<GetCommentModel> models);

    CreatedCommentResponseDto toCreateResponse(CreatedCommentModel model);

    PatchedCommentResponseDto toPatchResponse(PatchedCommentModel model);
}
