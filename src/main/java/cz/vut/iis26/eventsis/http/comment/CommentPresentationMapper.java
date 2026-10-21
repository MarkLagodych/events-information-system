package cz.vut.iis26.eventsis.http.comment;

import cz.vut.iis26.eventsis.domain.comment.CreatedCommentModel;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.comment.PatchedCommentModel;

import java.util.List;

public interface CommentPresentationMapper {

    GetCommentResponseDto toGetResponse(GetCommentModel model);

    List<GetCommentResponseDto> toGetResponseList(List<GetCommentModel> models);

    CreatedCommentResponseDto toCreateResponse(CreatedCommentModel model);

    PatchedCommentResponseDto toPatchResponse(PatchedCommentModel model);
}
