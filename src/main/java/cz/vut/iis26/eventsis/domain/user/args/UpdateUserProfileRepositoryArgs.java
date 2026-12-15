package cz.vut.iis26.eventsis.domain.user.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class UpdateUserProfileRepositoryArgs {

    private final UUID id;
    private final String email;
    private final String login;
    private final String passwordHash;
}
