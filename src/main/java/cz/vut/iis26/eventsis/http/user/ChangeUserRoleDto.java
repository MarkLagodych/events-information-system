package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ChangeUserRoleDto {

    private final UserRole role;
}
