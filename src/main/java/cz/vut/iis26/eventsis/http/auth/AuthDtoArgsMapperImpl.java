package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.domain.auth.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserArgs;
import org.springframework.stereotype.Component;

@Component
public class AuthDtoArgsMapperImpl implements AuthDtoArgsMapper {

    @Override
    public RegisterUserArgs toRegisterArgs(RegisterUserDto dto) {
        return new RegisterUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword()
        );
    }

    @Override
    public LoginUserArgs toLoginArgs(LoginUserDto dto) {
        return new LoginUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword()
        );
    }
}
