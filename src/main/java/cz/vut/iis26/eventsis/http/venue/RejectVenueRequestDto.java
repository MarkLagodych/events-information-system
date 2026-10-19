package cz.vut.iis26.eventsis.http.venue;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectVenueRequestDto {

    private final String rejectionReason;
}
