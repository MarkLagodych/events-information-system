package cz.vut.iis26.eventsis.http.comment.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id", // PK
    "body",
    "createdAt",
    "eventId", // FK
    "authorId" // FK
})
public class CreatedCommentResponseDto {

    private final Long id; // PK
    private final String body;
    private final Instant createdAt;
    private final Long eventId; // FK
    private final UUID authorId; // FK
}
