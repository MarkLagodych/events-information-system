package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.domain.auth.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserArgs;

public interface AuthDtoArgsMapper {

    RegisterUserArgs toRegisterArgs(RegisterUserDto dto);

    LoginUserArgs toLoginArgs(LoginUserDto dto);
}
