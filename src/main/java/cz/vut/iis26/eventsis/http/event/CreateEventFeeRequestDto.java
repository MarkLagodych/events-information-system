package cz.vut.iis26.eventsis.http.event;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class CreateEventFeeRequestDto {

    @NotBlank
    private final String name;

    @NotNull
    @DecimalMin("0.0")
    private final BigDecimal price;
}
