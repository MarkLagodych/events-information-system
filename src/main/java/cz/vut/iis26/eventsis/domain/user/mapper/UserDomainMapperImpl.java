package cz.vut.iis26.eventsis.domain.user.mapper;

import cz.vut.iis26.eventsis.domain.user.args.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;
import org.springframework.stereotype.Component;

@Component
public class UserDomainMapperImpl implements UserDomainMapper {

    @Override
    public CreateUserRepositoryArgs fromCreateArgs(
        CreateUserArgs args,
        String passwordHash
    ) {
        return new CreateUserRepositoryArgs(
            args.getEmail(),
            args.getLogin(),
            passwordHash,
            args.getRole()
        );
    }

    @Override
    public UpdateUserProfileRepositoryArgs toUpdateProfileRepositoryArgs(
        UpdateUserProfileArgs args,
        String passwordHash
    ) {
        return new UpdateUserProfileRepositoryArgs(
            args.getId(),
            args.getEmail(),
            args.getLogin(),
            passwordHash
        );
    }
}
