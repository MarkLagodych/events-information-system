package cz.vut.iis26.eventsis.http.venue;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectVenueRequestDto {

    @NotBlank
    private final String rejectionReason;
}
