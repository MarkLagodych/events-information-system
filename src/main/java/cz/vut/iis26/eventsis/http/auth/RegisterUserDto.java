package cz.vut.iis26.eventsis.http.auth;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterUserDto {

    private final String login;
    private final String email;
    private final String password;
    // TODO
}
