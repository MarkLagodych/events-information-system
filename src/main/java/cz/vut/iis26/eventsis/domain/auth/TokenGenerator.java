package cz.vut.iis26.eventsis.domain.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class TokenGenerator {

    @Value("${jwt.issuer}")
    private String issuer;

    private final JwtEncoder jwtEncoder;

    public TokenGenerator(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    public String generate(AuthenticatedUserModel user) {
        Instant now = Instant.now();

        JwsHeader jwsHeader = JwsHeader.with(MacAlgorithm.HS256).build();

        JwtClaimsSet jwtClaimsSet = JwtClaimsSet
            .builder()
            .issuer(issuer)
            .subject(user.getId().toString())
            .issuedAt(now)
            .expiresAt(now.plusSeconds(3600))
            .claim("login", user.getLogin())
            .claim("email", user.getEmail())
            .claim("role", user.getRole().name())
            .build();

        return jwtEncoder
            .encode(JwtEncoderParameters.from(jwsHeader, jwtClaimsSet))
            .getTokenValue();
    }
}
