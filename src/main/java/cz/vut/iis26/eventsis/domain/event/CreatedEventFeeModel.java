package cz.vut.iis26.eventsis.domain.event;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class CreatedEventFeeModel {

    private final Long id; // PK
    private final String name;
    private final BigDecimal price;
}
