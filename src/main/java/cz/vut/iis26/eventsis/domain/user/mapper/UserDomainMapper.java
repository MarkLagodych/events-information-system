package cz.vut.iis26.eventsis.domain.user.mapper;

import cz.vut.iis26.eventsis.domain.user.args.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;

public interface UserDomainMapper {

    CreateUserRepositoryArgs fromCreateArgs(
        CreateUserArgs args,
        String passwordHash
    );

    UpdateUserProfileRepositoryArgs toUpdateProfileRepositoryArgs(
        UpdateUserProfileArgs args,
        String passwordHash
    );
}
