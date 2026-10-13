package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.domain.auth.AuthService;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService service;
    private final AuthDtoArgsMapper mapper;

    public AuthController(
        AuthService service,
        AuthDtoArgsMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto register(
        @Valid @RequestBody RegisterUserDto dto,
        HttpServletRequest request
    ) {
        String token = service.register(mapper.toRegisterArgs(dto));

        return new GlobalCreatedDto(
            "Registered successfully",
            token,
            request.getRequestURI()
        );
    }

    @PostMapping("/auth/login")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto login(
        @Valid @RequestBody LoginUserDto dto,
        HttpServletRequest request
    ) {
        String token = service.login(mapper.toLoginArgs(dto));

        return new GlobalOkDto(
            "Login successful",
            token,
            request.getRequestURI()
        );
    }
}
