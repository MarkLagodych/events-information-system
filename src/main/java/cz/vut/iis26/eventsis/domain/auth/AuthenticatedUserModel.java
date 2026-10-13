package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class AuthenticatedUserModel {

    private final UUID id;
    private final String email;
    private final String login;
    private final String hashedPassword;
    private final UserRole role;
    private final boolean active;
}
