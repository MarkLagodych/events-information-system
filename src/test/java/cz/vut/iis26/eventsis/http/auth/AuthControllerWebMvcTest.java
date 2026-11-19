package cz.vut.iis26.eventsis.http.auth;

import cz.vut.iis26.eventsis.config.security.SecurityConfig;
import cz.vut.iis26.eventsis.domain.auth.AuthService;
import cz.vut.iis26.eventsis.http.shared.errors.CustomResponseEntityExceptionHandler;
import cz.vut.iis26.eventsis.http.shared.errors.ResponseStatusMapper;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;

@WebMvcTest(
    controllers = AuthController.class,
    properties = "app.admin.enabled=false"
)
@Import({
    SecurityConfig.class,
    AuthDtoArgsMapperImpl.class,
    CustomResponseEntityExceptionHandler.class,
    ResponseStatusMapper.class
})
public class AuthControllerWebMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService service;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Nested
    class Register {

        // TODO
        @Test
        void shouldReturnCreatedWhenRegistrationIsValid() {
            // when(service.register());
        }
    }

    @Nested
    class Login {

        // TODO
    }
}
