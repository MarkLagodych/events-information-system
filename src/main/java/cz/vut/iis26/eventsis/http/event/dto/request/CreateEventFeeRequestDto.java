package cz.vut.iis26.eventsis.http.event.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class CreateEventFeeRequestDto {

    @NotBlank
    @Size(max = 255)
    private final String name;

    @NotNull
    @DecimalMin("0.0")
    @Digits(integer = 36, fraction = 2)
    private final BigDecimal price;
}
