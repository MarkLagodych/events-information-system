package cz.vut.iis26.eventsis.http.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterUserDto {

    @NotBlank
    @Email
    @Size(max = 255)
    private final String email;

    @NotBlank
    @Size(max = 255)
    private final String login;

    @NotBlank
    @Size(min = 8, max = 72)
    private final String password;
}
