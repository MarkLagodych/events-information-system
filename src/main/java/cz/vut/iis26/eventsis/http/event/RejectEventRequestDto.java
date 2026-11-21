package cz.vut.iis26.eventsis.http.event;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectEventRequestDto {

    @NotBlank
    private final String rejectionReason;
}
