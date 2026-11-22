package cz.vut.iis26.eventsis.http.review.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateReviewRequestDto {

    @NotNull
    @Min(1)
    @Max(5)
    private final Integer rating;
}
