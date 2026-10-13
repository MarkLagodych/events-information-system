package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;
import org.springframework.stereotype.Component;

@Component
public class UserPersistenceMapperImpl implements UserPersistenceMapper {

    @Override
    public UserEntity fromRegisterArgs(RegisterUserRepositoryArgs args) {
        return new UserEntity(
            args.getLogin(),
            args.getEmail(),
            args.getPasswordHash(),
            args.getRole()
        );
    }

    @Override
    public AuthenticatedUserModel toAuthModel(UserEntity entity) {
        return new AuthenticatedUserModel(
            entity.getId(),
            entity.getLogin(),
            entity.getEmail(),
            entity.getPasswordHash(),
            entity.getRole(),
            entity.isActive()
        );
    }
}
