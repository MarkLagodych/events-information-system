package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;

public interface UserPersistenceMapper {

    UserEntity fromRegisterArgs(RegisterUserRepositoryArgs args);

    AuthenticatedUserModel toAuthModel(UserEntity entity);
}
