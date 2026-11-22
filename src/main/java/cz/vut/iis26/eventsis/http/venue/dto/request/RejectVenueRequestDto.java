package cz.vut.iis26.eventsis.http.venue.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectVenueRequestDto {

    @NotBlank
    @Size(max = 255)
    private final String rejectionReason;
}
