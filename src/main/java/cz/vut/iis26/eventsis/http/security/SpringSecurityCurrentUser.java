package cz.vut.iis26.eventsis.http.security;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthenticatedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Objects;
import java.util.UUID;

@Component
public class SpringSecurityCurrentUser implements CurrentUser {

    @Override
    public UUID getId() {
        JwtAuthenticationToken jwtAuthenticationToken = getAuthenticated();

        return UUID.fromString(
            Objects.requireNonNull(
                jwtAuthenticationToken.getToken().getSubject(),
                "'token' cannot be null."
            )
        );
    }

    @Override
    public UUID getSessionId() {
        String tokenId = getAuthenticated().getToken().getId();

        if (tokenId == null) {
            throw new UnauthenticatedException("Missing JWT ID.");
        }

        try {
            return UUID.fromString(tokenId);
        } catch (IllegalArgumentException ex) {
            throw new UnauthenticatedException("Invalid JWT ID.");
        }
    }

    @Override
    public boolean hasAnyRole(UserRole... roles) {
        JwtAuthenticationToken jwtAuthenticationToken = getAuthenticated();

        return jwtAuthenticationToken.getAuthorities()
            .stream()
            .map(GrantedAuthority::getAuthority)
            .filter(Objects::nonNull)
            .anyMatch(authority ->
                Arrays
                    .stream(roles)
                    .anyMatch(role ->
                        authority.equals("ROLE_" + role.name())
                    )
            );
    }

    private JwtAuthenticationToken getAuthenticated() {
        Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

        if (
            !(authentication instanceof JwtAuthenticationToken jwtAuthenticationToken)
                || !authentication.isAuthenticated()
        ) {
            throw new UnauthenticatedException(
                "Authentication is required."
            );
        }

        return jwtAuthenticationToken;
    }
}
