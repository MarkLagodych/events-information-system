package cz.vut.iis26.eventsis.domain.user.args;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchUserRoleRepositoryArgs {

    private final UUID id;
    private final UserRole role;
}
