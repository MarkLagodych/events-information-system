package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateUserDto {

    @NotBlank
    @Email
    private final String email;

    @NotBlank
    private final String login;

    @NotBlank
    private final String password;

    @NotNull
    private final UserRole role;
}
