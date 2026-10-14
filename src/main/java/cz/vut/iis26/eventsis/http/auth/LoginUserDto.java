package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.http.shared.annotations.ExactlyOneFieldPresent;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@ExactlyOneFieldPresent(fields = {
    "email",
    "login"
})
public class LoginUserDto {

    private final String email;
    private final String login;

    @NotBlank
    private final String password;
}
