package cz.vut.iis26.eventsis.domain.user.args;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateUserArgs {

    private final String email;
    private final String login;
    private final String password;
    private final UserRole role;
}
