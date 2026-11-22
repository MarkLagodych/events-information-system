package cz.vut.iis26.eventsis.http.event_registration.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GetEventRegistrationCountResponseDto {

    private final long count;
}
