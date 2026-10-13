package cz.vut.iis26.eventsis.http.security;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Objects;
import java.util.UUID;

@Component
public class SpringSecurityCurrentUser implements CurrentUser {

    @Override
    public UUID getId() {
        Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

        if (
            !(authentication instanceof JwtAuthenticationToken jwtAuthenticationToken)
                || !authentication.isAuthenticated()
        ) {
            throw new UnauthorizedException(
                "Authentication is required."
            );
        }

        return UUID.fromString(
            Objects.requireNonNull(
                jwtAuthenticationToken.getToken().getSubject(),
                "'token' cannot be null."
            )
        );
    }
}
