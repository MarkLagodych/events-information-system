package cz.vut.iis26.eventsis.config.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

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

            .authorizeHttpRequests(
                auth -> auth
                    // Actuator
                    .requestMatchers(
                        HttpMethod.GET,
                        "/actuator/health"
                    ).permitAll()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/actuator/health/**"
                    ).permitAll()
                    // Authentication
                    .requestMatchers(
                        HttpMethod.POST,
                        "/api/auth/register"
                    ).permitAll()
                    .requestMatchers(
                        HttpMethod.POST,
                        "/api/auth/login"
                    ).permitAll()
                    // Users
                    .requestMatchers(
                        HttpMethod.POST,
                        "/api/users"
                    ).hasRole("ADMIN")
                    .requestMatchers(
                        HttpMethod.PATCH,
                        "/api/users/*/role"
                    ).hasRole("ADMIN")
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/users"
                    ).hasRole("ADMIN")
                    .requestMatchers(
                        HttpMethod.PATCH,
                        "/api/users/*/active"
                    ).hasRole("ADMIN")
                    // Categories
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/categories"
                    ).permitAll()
                    // Venues
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/venues"
                    ).permitAll()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/venues/*"
                    ).permitAll()
                    // Approved events
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/events"
                    ).permitAll()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/events/*"
                    ).permitAll()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/events/*/comments",
                        "/api/events/*/reviews"
                    ).permitAll()
                    // Rest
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
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("role");
        authoritiesConverter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);

        return converter;
    }
}
