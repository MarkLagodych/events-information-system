package cz.vut.iis26.eventsis.domain.auth;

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
            args.getLogin(),
            args.getEmail(),
            passwordHash,
            role
        );
    }
}
