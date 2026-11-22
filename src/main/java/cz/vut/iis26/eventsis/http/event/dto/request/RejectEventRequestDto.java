package cz.vut.iis26.eventsis.http.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectEventRequestDto {

    @NotBlank
    @Size(max = 255)
    private final String rejectionReason;
}
