package cz.vut.iis26.eventsis.domain.user;

public interface UserDomainMapper {

    CreateUserRepositoryArgs fromCreateArgs(
        CreateUserArgs args, String passwordHash);

    UpdateUserProfileRepositoryArgs toUpdateProfileRepositoryArgs(
        UpdateUserProfileArgs args);
}
