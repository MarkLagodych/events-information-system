package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.user.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.CreateUserArgs;

import java.util.UUID;

public interface UserPresentationMapper {

    CreateUserArgs fromCreateDto(CreateUserDto dto);

    ChangeUserRoleArgs fromChangeRoleDto(UUID userId, ChangeUserRoleDto dto);
}
