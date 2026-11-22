package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.UserModel;
import org.springframework.stereotype.Component;

@Component
public class UserPersistenceMapperImpl implements UserPersistenceMapper {

    @Override
    public UserModel toModel(UserEntity entity) {
        return new UserModel(
            entity.getId(),
            entity.getLogin(),
            entity.getEmail(),
            entity.getRole(),
            entity.isActive()
        );
    }

    @Override
    public UserEntity fromCreateArgs(CreateUserRepositoryArgs args) {
        return new UserEntity(
            args.getEmail(),
            args.getLogin(),
            args.getPasswordHash(),
            args.getRole()
        );
    }
}
