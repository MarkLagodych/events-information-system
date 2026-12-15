package cz.vut.iis26.eventsis.http.user.mapper;

import cz.vut.iis26.eventsis.domain.user.args.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileArgs;
import cz.vut.iis26.eventsis.http.user.dto.request.ChangeUserRoleRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.CreateUserRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.UpdateUserProfileRequestDto;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class UserPresentationMapperImpl implements UserPresentationMapper {

    @Override
    public CreateUserArgs fromCreateDto(CreateUserRequestDto dto) {
        return new CreateUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword(),
            dto.getRole()
        );
    }

    @Override
    public UpdateUserProfileArgs fromUpdateProfileDto(
        UUID userId,
        UpdateUserProfileRequestDto dto
    ) {
        return new UpdateUserProfileArgs(
            userId,
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword()
        );
    }

    @Override
    public ChangeUserRoleArgs fromChangeRoleDto(UUID userId, ChangeUserRoleRequestDto dto) {
        return new ChangeUserRoleArgs(
            userId,
            dto.getRole()
        );
    }
}
