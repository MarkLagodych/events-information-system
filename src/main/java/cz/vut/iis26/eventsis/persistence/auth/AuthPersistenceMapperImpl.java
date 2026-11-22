package cz.vut.iis26.eventsis.persistence.auth;

import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import org.springframework.stereotype.Component;

@Component
public class AuthPersistenceMapperImpl implements AuthPersistenceMapper {

    @Override
    public UserEntity fromRegisterArgs(RegisterUserRepositoryArgs args) {
        return new UserEntity(
            args.getEmail(),
            args.getLogin(),
            args.getPasswordHash(),
            args.getRole()
        );
    }

    @Override
    public AuthenticatedUserModel toAuthModel(UserEntity entity) {
        return new AuthenticatedUserModel(
            entity.getId(),
            entity.getEmail(),
            entity.getLogin(),
            entity.getPasswordHash(),
            entity.getRole(),
            entity.isActive()
        );
    }
}
