package cz.vut.iis26.eventsis.domain.auth.args;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterUserRepositoryArgs {

    private final String email;
    private final String login;
    private final String passwordHash;
    private final UserRole role;
}
