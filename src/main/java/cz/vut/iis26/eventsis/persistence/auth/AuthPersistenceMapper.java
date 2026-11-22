package cz.vut.iis26.eventsis.persistence.auth;

import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;

public interface AuthPersistenceMapper {

    UserEntity fromRegisterArgs(RegisterUserRepositoryArgs args);

    AuthenticatedUserModel toAuthModel(UserEntity entity);
}
