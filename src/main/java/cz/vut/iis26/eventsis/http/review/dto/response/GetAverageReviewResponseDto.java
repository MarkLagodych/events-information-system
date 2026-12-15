package cz.vut.iis26.eventsis.http.review.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.ALWAYS)
public record GetAverageReviewResponseDto(Double averageRating) {}
