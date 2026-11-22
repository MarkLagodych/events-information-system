package cz.vut.iis26.eventsis.http.review.mapper;

import cz.vut.iis26.eventsis.domain.review.CreatedReviewModel;
import cz.vut.iis26.eventsis.domain.review.GetReviewModel;
import cz.vut.iis26.eventsis.domain.review.PatchedReviewModel;
import cz.vut.iis26.eventsis.http.review.dto.response.CreatedReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.GetReviewResponseDto;
import cz.vut.iis26.eventsis.http.review.dto.response.PatchedReviewResponseDto;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ReviewPresentationMapperImpl
    implements ReviewPresentationMapper {

    @Override
    public GetReviewResponseDto toGetResponse(GetReviewModel model) {
        return new GetReviewResponseDto(
            model.getId(),
            model.getRating(),
            model.getEventId(),
            model.getAuthorId()
        );
    }

    @Override
    public List<GetReviewResponseDto> toGetResponseList(
        List<GetReviewModel> models
    ) {
        return models
            .stream()
            .map(this::toGetResponse)
            .toList();
    }

    @Override
    public CreatedReviewResponseDto toCreateResponse(CreatedReviewModel model) {
        return new CreatedReviewResponseDto(
            model.getId(),
            model.getRating(),
            model.getEventId(),
            model.getAuthorId()
        );
    }

    @Override
    public PatchedReviewResponseDto toPatchResponse(PatchedReviewModel model) {
        return new PatchedReviewResponseDto(
            model.getId(),
            model.getRating(),
            model.getEventId(),
            model.getAuthorId()
        );
    }
}
