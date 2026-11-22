package cz.vut.iis26.eventsis.http.review.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id", // PK
    "rating",
    "eventId", // FK
    "authorId" // FK
})
public class CreatedReviewResponseDto {

    private final Long id; // PK
    private final Integer rating;
    private final Long eventId; // FK
    private final UUID authorId; // FK
}
