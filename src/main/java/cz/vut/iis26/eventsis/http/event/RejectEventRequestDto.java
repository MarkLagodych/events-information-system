package cz.vut.iis26.eventsis.http.event;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectEventRequestDto {

    private final String rejectionReason;
}
