package cz.vut.iis26.eventsis.http.review;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateReviewRequestDto {

    @Positive
    @NotNull
    private final Integer rating;
}
