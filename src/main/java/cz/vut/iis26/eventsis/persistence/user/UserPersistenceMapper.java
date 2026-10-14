package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.user.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.UserModel;

public interface UserPersistenceMapper {

    UserModel toModel(UserEntity entity);

    UserEntity fromCreateArgs(CreateUserRepositoryArgs args);
}
