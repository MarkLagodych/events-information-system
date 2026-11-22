package cz.vut.iis26.eventsis.http.event.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id", // PK
    "name",
    "price"
})
public class PatchedEventFeeResponseDto {

    private final Long id; // PK
    private final String name;
    private final BigDecimal price;
}
