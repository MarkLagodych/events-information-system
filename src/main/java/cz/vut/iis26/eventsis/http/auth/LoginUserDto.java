package cz.vut.iis26.eventsis.http.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginUserDto {

    @NotBlank
    private final String login;

    // TODO: private final String email;

    @NotBlank
    private final String password;
}
