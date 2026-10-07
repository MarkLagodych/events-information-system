package cz.vut.iis26.eventsis.domain.auth;

import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthService service;

    public AuthService(
        AuthService service
    ) {
        this.service = service;
    }

    public void register() {
        // TODO
    }
}
