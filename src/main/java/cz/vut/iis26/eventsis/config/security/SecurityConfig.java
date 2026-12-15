package cz.vut.iis26.eventsis.config.security;

import cz.vut.iis26.eventsis.domain.auth.SessionService;
import cz.vut.iis26.eventsis.domain.user.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import java.util.List;
import java.util.UUID;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        JwtAuthenticationConverter jwtAuthenticationConverter
    ) {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .requestCache(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable)

            .sessionManagement(
                session -> session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth
                // Frontend
                .requestMatchers(HttpMethod.GET,
                    "/",
                    "/index.html",
                    "/assets/**",
                    "/spa/**"
                ).permitAll()

                // Backend
                .requestMatchers(HttpMethod.POST,
                    "/api/auth/register",
                    "/api/auth/login"
                ).permitAll()
                .requestMatchers(HttpMethod.GET,
                    "/api/users/{userId}/public",
                    "/api/categories",
                    "/api/events",
                    "/api/events/{eventId:[0-9]+}",
                    "/api/events/{eventId:[0-9]+}/comments",
                    "/api/events/{eventId:[0-9]+}/reviews",
                    "/api/events/{eventId:[0-9]+}/reviews/average",
                    "/api/events/{eventId:[0-9]+}/registrations/count",
                    "/api/venues",
                    "/api/venues/{venueId:[0-9]+}"
                ).permitAll()

                .requestMatchers(HttpMethod.POST, "/api/users").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/users").hasRole("ADMIN")

                .requestMatchers(HttpMethod.PATCH, "/api/users/me").authenticated()

                .requestMatchers(HttpMethod.PATCH, "/api/users/*").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/users/*/role").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/users/*/active").hasRole("ADMIN")

                .anyRequest().authenticated()
            )

            .oauth2ResourceServer(
                resourceServer -> resourceServer
                    .jwt(jwt -> jwt
                        .jwtAuthenticationConverter(jwtAuthenticationConverter)
                    )
            )

            .build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter(
        UserRepository repository,
        SessionService sessionService
    ) {
        JwtAuthenticationConverter converter =
            new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            String subject = jwt.getSubject();

            if (subject == null) {
                throw new BadCredentialsException(
                    "Missing JWT subject."
                );
            }

            UUID userId;

            try {
                userId = UUID.fromString(jwt.getSubject());
            } catch (RuntimeException e) {
                throw new BadCredentialsException(
                    "Invalid JWT subject.", e
                );
            }

            var user = repository
                .findById(userId)
                .orElseThrow(() -> new BadCredentialsException(
                    "Authenticated user no longer exists."
                ));

            if (!user.isActive()) {
                throw new BadCredentialsException(
                    "User account is inactive."
                );
            }

            sessionService.recordActivity(jwt.getId(), userId);

            return List.of(
                new SimpleGrantedAuthority(
                    "ROLE_" + user.getRole().name()
                )
            );
        });

        return converter;
    }
}
