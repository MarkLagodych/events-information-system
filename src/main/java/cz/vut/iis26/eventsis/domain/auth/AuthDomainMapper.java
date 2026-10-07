package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;

public interface AuthDomainMapper {

    RegisterUserRepositoryArgs fromRegisterArgs(
        RegisterUserArgs args, String passwordHash, UserRole role);
}
