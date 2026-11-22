package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.user.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.UpdateUserProfileArgs;

import java.util.UUID;

public interface UserPresentationMapper {

    CreateUserArgs fromCreateDto(CreateUserDto dto);

    UpdateUserProfileArgs fromUpdateProfileDto(
        UUID userId, UpdateUserProfileDto dto);

    ChangeUserRoleArgs fromChangeRoleDto(UUID userId, ChangeUserRoleDto dto);
}
