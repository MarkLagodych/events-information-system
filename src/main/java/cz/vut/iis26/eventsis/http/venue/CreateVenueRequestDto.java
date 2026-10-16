package cz.vut.iis26.eventsis.http.venue;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateVenueRequestDto {

    @NotBlank
    private final String name;

    @NotBlank
    private final String address;

    @NotBlank
    private final String description;
}
