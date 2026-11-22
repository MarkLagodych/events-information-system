package cz.vut.iis26.eventsis.domain.auth.mapper;

import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;

public interface AuthDomainMapper {

    RegisterUserRepositoryArgs fromRegisterArgs(
        RegisterUserArgs args, String passwordHash, UserRole role);
}
