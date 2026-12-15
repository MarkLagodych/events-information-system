package cz.vut.iis26.eventsis.http.user.dto.request;

import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@AtLeastOneFieldNotNull(fields = {"email", "login", "password"})
public class UpdateUserProfileRequestDto {

    @Email
    @Size(max = 255)
    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Email cannot be blank."
    )
    private final String email;

    @Size(max = 255)
    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Login cannot be blank."
    )
    private final String login;

    @Size(min = 8, max = 72)
    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Password cannot be blank."
    )
    private final String password;
}
