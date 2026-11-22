package cz.vut.iis26.eventsis.http.review.mapper;

import cz.vut.iis26.eventsis.domain.review.CreatedReviewModel;
import cz.vut.iis26.eventsis.domain.review.GetReviewModel;
import cz.vut.iis26.eventsis.domain.review.PatchedReviewModel;
import cz.vut.iis26.eventsis.http.review.dto.response.CreatedReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.GetReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.PatchedReviewResponseDto;

import java.util.List;

public interface ReviewPresentationMapper {

    GetReviewResponseDto toGetResponse(GetReviewModel model);

    List<GetReviewResponseDto> toGetResponseList(List<GetReviewModel> models);

    CreatedReviewResponseDto toCreateResponse(CreatedReviewModel model);

    PatchedReviewResponseDto toPatchResponse(PatchedReviewModel model);
}
