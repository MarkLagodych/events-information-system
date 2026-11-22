package cz.vut.iis26.eventsis.domain.user;

import org.springframework.stereotype.Component;

@Component
public class UserDomainMapperImpl implements UserDomainMapper {

    @Override
    public CreateUserRepositoryArgs fromCreateArgs(CreateUserArgs args, String passwordHash) {
        return new CreateUserRepositoryArgs(
            args.getEmail(),
            args.getLogin(),
            passwordHash,
            args.getRole()
        );
    }

    @Override
    public UpdateUserProfileRepositoryArgs toUpdateProfileRepositoryArgs(
        UpdateUserProfileArgs args
    ) {
        return new UpdateUserProfileRepositoryArgs(
            args.getId(),
            args.getEmail(),
            args.getLogin()
        );
    }
}
