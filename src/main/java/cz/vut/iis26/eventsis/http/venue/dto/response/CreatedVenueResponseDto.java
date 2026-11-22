package cz.vut.iis26.eventsis.http.venue.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id",
    "name",
    "address",
    "description",
    "status",
    "proposedById"
})
public class CreatedVenueResponseDto {

    private final Long id; // PK
    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status;
    private final UUID proposedById; // FK
}
