package cz.vut.iis26.eventsis.domain.auth;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AdminBootstrapArgs {

    private final String email;
    private final String login;
    private final String password;
}
