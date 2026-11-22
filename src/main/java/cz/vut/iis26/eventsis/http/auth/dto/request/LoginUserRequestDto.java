package cz.vut.iis26.eventsis.http.auth.dto.request;

import cz.vut.iis26.eventsis.http.shared.annotations.ExactlyOneFieldPresent;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@ExactlyOneFieldPresent(fields = {
    "email",
    "login"
})
public class LoginUserRequestDto {

    @Email
    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Email cannot be blank."
    )
    @Size(max = 255)
    private final String email;

    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Login cannot be blank."
    )
    @Size(max = 255)
    private final String login;

    @NotBlank
    @Size(max = 255)
    private final String password;
}
