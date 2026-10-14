package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.user.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.CreateUserArgs;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class UserPresentationMapperImpl implements UserPresentationMapper {

    @Override
    public CreateUserArgs fromCreateDto(CreateUserDto dto) {
        return new CreateUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword(),
            dto.getRole()
        );
    }

    @Override
    public ChangeUserRoleArgs fromChangeRoleDto(UUID userId, ChangeUserRoleDto dto) {
        return new ChangeUserRoleArgs(
            userId,
            dto.getRole()
        );
    }
}
