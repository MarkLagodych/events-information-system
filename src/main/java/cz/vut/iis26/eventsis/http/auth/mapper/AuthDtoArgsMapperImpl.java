package cz.vut.iis26.eventsis.http.auth.mapper;

import cz.vut.iis26.eventsis.domain.auth.args.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.http.auth.dto.request.LoginUserRequestDto;
import cz.vut.iis26.eventsis.http.auth.dto.request.RegisterUserRequestDto;
import org.springframework.stereotype.Component;

@Component
public class AuthDtoArgsMapperImpl implements AuthDtoArgsMapper {

    @Override
    public RegisterUserArgs toRegisterArgs(RegisterUserRequestDto dto) {
        return new RegisterUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword()
        );
    }

    @Override
    public LoginUserArgs toLoginArgs(LoginUserRequestDto dto) {
        return new LoginUserArgs(
            dto.getEmail(),
            dto.getLogin(),
            dto.getPassword()
        );
    }
}
