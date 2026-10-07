package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterUserDto {

    @NotBlank
    private final String login;

    @NotBlank
    @Email
    private final String email;

    @NotBlank
    private final String password;
}
