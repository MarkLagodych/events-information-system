package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.domain.auth.AuthService;
import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.auth.SessionService;
import cz.vut.iis26.eventsis.http.auth.dto.request.LoginUserRequestDto;
import cz.vut.iis26.eventsis.http.auth.dto.request.RegisterUserRequestDto;
import cz.vut.iis26.eventsis.http.auth.mapper.AuthDtoArgsMapper;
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
    private final SessionService sessionService;
    private final CurrentUser currentUser;

    public AuthController(
        AuthService service,
        AuthDtoArgsMapper mapper,
        SessionService sessionService,
        CurrentUser currentUser
    ) {
        this.service = service;
        this.mapper = mapper;
        this.sessionService = sessionService;
        this.currentUser = currentUser;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto register(
        @Valid @RequestBody RegisterUserRequestDto dto,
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
        @Valid @RequestBody LoginUserRequestDto dto,
        HttpServletRequest request
    ) {
        String token = service.login(mapper.toLoginArgs(dto));

        return new GlobalOkDto(
            "Login successful",
            token,
            request.getRequestURI()
        );
    }

    @PostMapping("/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout() {
        sessionService.logout(
            currentUser.getSessionId(),
            currentUser.getId()
        );
    }
}
