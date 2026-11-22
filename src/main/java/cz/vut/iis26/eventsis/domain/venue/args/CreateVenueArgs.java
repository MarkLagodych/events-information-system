package cz.vut.iis26.eventsis.domain.venue.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateVenueArgs {

    private final String name;
    private final String address;
    private final String description;
}
