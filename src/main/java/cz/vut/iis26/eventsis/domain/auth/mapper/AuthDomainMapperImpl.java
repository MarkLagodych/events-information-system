package cz.vut.iis26.eventsis.domain.auth.mapper;

import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import org.springframework.stereotype.Component;

@Component
public class AuthDomainMapperImpl implements AuthDomainMapper {

    @Override
    public RegisterUserRepositoryArgs fromRegisterArgs(
        RegisterUserArgs args,
        String passwordHash,
        UserRole role
    ) {
        return new RegisterUserRepositoryArgs(
            args.getEmail(),
            args.getLogin(),
            passwordHash,
            role
        );
    }
}
