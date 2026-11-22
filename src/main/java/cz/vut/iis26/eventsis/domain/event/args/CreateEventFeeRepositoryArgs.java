package cz.vut.iis26.eventsis.domain.event.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class CreateEventFeeRepositoryArgs {

    private final String name;
    private final BigDecimal price;
}
