package cz.vut.iis26.eventsis.http.user.mapper;

import cz.vut.iis26.eventsis.domain.user.args.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileArgs;
import cz.vut.iis26.eventsis.http.user.dto.request.ChangeUserRoleRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.CreateUserRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.UpdateUserProfileRequestDto;

import java.util.UUID;

public interface UserPresentationMapper {

    CreateUserArgs fromCreateDto(CreateUserRequestDto dto);

    UpdateUserProfileArgs fromUpdateProfileDto(
        UUID userId, UpdateUserProfileRequestDto dto);

    ChangeUserRoleArgs fromChangeRoleDto(UUID userId, ChangeUserRoleRequestDto dto);
}
