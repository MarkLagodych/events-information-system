package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.UserModel;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;

public interface UserPersistenceMapper {

    UserEntity fromRegisterArgs(RegisterUserRepositoryArgs args);

    UserModel toAuthModel(UserEntity entity);
}
