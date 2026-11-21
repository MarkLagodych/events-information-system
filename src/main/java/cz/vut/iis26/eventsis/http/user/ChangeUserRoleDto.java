package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ChangeUserRoleDto {

    @NotNull
    private final UserRole role;
}
