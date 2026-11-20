package cz.vut.iis26.eventsis.http.user;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ChangeUserActiveDto {

    @NotNull
    private final Boolean active;
}
