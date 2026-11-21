package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.http.shared.annotations.ExactlyOneFieldPresent;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@ExactlyOneFieldPresent(fields = {
    "email",
    "login"
})
public class LoginUserDto {

    @Email
    @Size(max = 255)
    private final String email;

    @Size(max = 255)
    private final String login;

    @NotBlank
    @Size(max = 255)
    private final String password;
}
