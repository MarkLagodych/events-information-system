package cz.vut.iis26.eventsis.http.event;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class CreateEventFeeRequestDto {

    private final String name;
    private final BigDecimal price;
}
