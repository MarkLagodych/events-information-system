package cz.vut.iis26.eventsis.http.auth.mapper;

import cz.vut.iis26.eventsis.domain.auth.args.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.http.auth.dto.request.LoginUserRequestDto;
import cz.vut.iis26.eventsis.http.auth.dto.request.RegisterUserRequestDto;

public interface AuthDtoArgsMapper {

    RegisterUserArgs toRegisterArgs(RegisterUserRequestDto dto);

    LoginUserArgs toLoginArgs(LoginUserRequestDto dto);
}
