package cz.vut.iis26.eventsis.http.user.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchUserActiveRequestDto {

    @NotNull
    private final Boolean active;
}
