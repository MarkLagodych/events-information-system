package cz.vut.iis26.eventsis.http;

import cz.vut.iis26.eventsis.config.security.SecurityConfig;
import cz.vut.iis26.eventsis.domain.auth.SessionService;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.user.UserModel;
import cz.vut.iis26.eventsis.domain.user.UserRepository;
import cz.vut.iis26.eventsis.domain.user.UserService;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapperImpl;
import cz.vut.iis26.eventsis.http.security.SpringSecurityCurrentUser;
import cz.vut.iis26.eventsis.http.shared.errors.CustomResponseEntityExceptionHandler;
import cz.vut.iis26.eventsis.http.shared.errors.ResponseStatusMapper;
import cz.vut.iis26.eventsis.http.user.UserController;
import cz.vut.iis26.eventsis.http.user.mapper.UserPresentationMapperImpl;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Real MVC, security filter chain and method security;
 * mocked JWT decoding and persistence.
 */
@SpringJUnitWebConfig(UserProfileControllerTest.Config.class)
class UserProfileControllerTest {

    @Configuration(proxyBeanMethods = false)
    @EnableWebMvc
    @Import({
        SecurityConfig.class,
        UserController.class,
        UserService.class,
        UserDomainMapperImpl.class,
        UserPresentationMapperImpl.class,
        SpringSecurityCurrentUser.class,
        CustomResponseEntityExceptionHandler.class,
        ResponseStatusMapper.class
    })
    static class Config {

        @Bean UserRepository userRepository() {
            return mock(UserRepository.class);
        }

        @Bean SessionService sessionService() {
            return mock(SessionService.class);
        }

        @Bean PasswordEncoder passwordEncoder() {
            return mock(PasswordEncoder.class);
        }

        @Bean JwtDecoder jwtDecoder() {
            return mock(JwtDecoder.class);
        }
    }

    @Autowired private WebApplicationContext context;
    @Autowired private UserRepository repository;
    @Autowired private SessionService sessions;
    @Autowired private PasswordEncoder encoder;
    @Autowired private JwtDecoder decoder;

    private MockMvc mvc;

    @BeforeEach void setUp() {
        reset(repository, sessions, encoder, decoder);

        mvc = MockMvcBuilders.webAppContextSetup(context)
            .addFilters(
                context.getBean(
                    "springSecurityFilterChain",
                    Filter.class
                )
            )
            .build();

        when(repository.findById(OWNER))
            .thenReturn(Optional.of(
                user(OWNER, UserRole.USER, true)
            ));

        when(repository.findById(OTHER))
            .thenReturn(Optional.of(
                new UserModel(
                    OTHER,
                    "other",
                    "other@example.test",
                    UserRole.USER,
                    true
                )
            ));

        when(repository.findById(ADMIN))
            .thenReturn(Optional.of(
                new UserModel(
                    ADMIN,
                    "admin",
                    "admin@example.test",
                    UserRole.ADMIN,
                    true
                )
            ));

        when(decoder.decode("owner-token"))
            .thenReturn(jwt("owner-token", OWNER));

        when(decoder.decode("admin-token"))
            .thenReturn(jwt("admin-token", ADMIN));
    }

    private Jwt jwt(String token, UUID id) {
        return Jwt.withTokenValue(token)
            .header("alg", "HS256")
            .claim("sub", id.toString())
            .claim("jti", UUID.randomUUID().toString())
            .build();
    }

    @Test void publicProfileReturnsEmailButNotPrivateFields()
        throws Exception {

        mvc.perform(get("/api/users/{id}/public", OTHER))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.id")
                .value(OTHER.toString()))
            .andExpect(jsonPath("$.data.details.login")
                .value("other"))
            .andExpect(jsonPath("$.data.details.email")
                .value("other@example.test"))
            .andExpect(jsonPath("$.data.details.role")
                .doesNotExist())
            .andExpect(jsonPath("$.data.details.active")
                .doesNotExist())
            .andExpect(jsonPath("$.data.details.password")
                .doesNotExist())
            .andExpect(jsonPath("$.data.details.passwordHash")
                .doesNotExist());
    }

    @Test void privateProfileRequiresAuthentication()
        throws Exception {

        mvc.perform(get("/api/users/me"))
            .andExpect(status().isUnauthorized());

        mvc.perform(patch("/api/users/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"updated\"}"))
            .andExpect(status().isUnauthorized());

        verify(repository, never()).updateProfile(any());
    }

    @Test void privateProfileReturnsAuthenticatedUsersDetails()
        throws Exception {

        mvc.perform(get("/api/users/me")
                .header("Authorization", "Bearer owner-token"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.id")
                .value(OWNER.toString()))
            .andExpect(jsonPath("$.data.details.email")
                .value("user@example.test"))
            .andExpect(jsonPath("$.data.details.role")
                .value("USER"))
            .andExpect(jsonPath("$.data.details.active")
                .value(true))
            .andExpect(jsonPath("$.data.details.password")
                .doesNotExist())
            .andExpect(jsonPath("$.data.details.passwordHash")
                .doesNotExist());
    }

    @Test void userCanUpdateOwnLoginAndPassword()
        throws Exception {

        when(encoder.encode("newPassword123"))
            .thenReturn("NEW_HASH");

        when(repository.updateProfile(any()))
            .thenReturn(new UserModel(
                OWNER,
                "updated",
                "user@example.test",
                UserRole.USER,
                true
            ));

        mvc.perform(patch("/api/users/me")
                .header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "login": "updated",
                        "password": "newPassword123"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.id")
                .value(OWNER.toString()))
            .andExpect(jsonPath("$.data.details.login")
                .value("updated"))
            .andExpect(jsonPath("$.data.details.passwordHash")
                .doesNotExist());

        verify(repository).updateProfile(argThat(a ->
            OWNER.equals(a.getId())
                && "updated".equals(a.getLogin())
                && "NEW_HASH".equals(a.getPasswordHash())
        ));
    }

    @Test void userCannotUpdateAnotherProfileOrManageAccounts()
        throws Exception {

        mvc.perform(patch("/api/users/{id}", OTHER)
                .header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"updated\"}"))
            .andExpect(status().isForbidden());

        mvc.perform(patch("/api/users/{id}/role", OWNER)
                .header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"ADMIN\"}"))
            .andExpect(status().isForbidden());

        mvc.perform(patch("/api/users/{id}/active", OWNER)
                .header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"active\":false}"))
            .andExpect(status().isForbidden());

        mvc.perform(get("/api/users")
                .header("Authorization", "Bearer owner-token"))
            .andExpect(status().isForbidden());

        verify(repository, never()).updateProfile(any());
        verify(repository, never()).patchRoleByAdmin(any());
        verify(repository, never()).setActive(any(), anyBoolean());
        verify(repository, never()).findAll(any());
    }

    @Test void adminCanUpdateAnotherProfile()
        throws Exception {

        when(repository.updateProfile(any()))
            .thenReturn(new UserModel(
                OTHER,
                "updated",
                "other@example.test",
                UserRole.USER,
                true
            ));

        mvc.perform(patch("/api/users/{id}", OTHER)
                .header("Authorization", "Bearer admin-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"updated\"}"))
            .andExpect(status().isOk());

        verify(repository).updateProfile(argThat(a ->
            OTHER.equals(a.getId())
                && "updated".equals(a.getLogin())
                && a.getPasswordHash() == null
        ));
    }

    @Test void emptySelfPatchIsRejected() throws Exception {
        mvc.perform(patch("/api/users/me")
                .header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest());

        verify(repository, never()).updateProfile(any());
    }

    @Test void adminListingUsesDefaultPagination()
        throws Exception {

        var pageable = PageRequest.of(
            0, 20, Sort.by("login", "id")
        );

        when(repository.findAll(pageable))
            .thenReturn(new PageImpl<>(
                List.of(user(OWNER, UserRole.USER, true)),
                pageable,
                1
            ));

        mvc.perform(get("/api/users")
                .header("Authorization", "Bearer admin-token"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.content[0].email")
                .value("user@example.test"))
            .andExpect(jsonPath("$.data.details.number")
                .value(0))
            .andExpect(jsonPath("$.data.details.size")
                .value(20))
            .andExpect(jsonPath("$.data.details.totalElements")
                .value(1));

        verify(repository).findAll(pageable);
    }

    @Test void adminListingSupportsCustomPagination()
        throws Exception {

        var pageable = PageRequest.of(
            1, 2,
            Sort.by(Sort.Direction.DESC, "email", "id")
        );

        when(repository.findAll(pageable))
            .thenReturn(new PageImpl<>(
                List.of(user(OWNER, UserRole.USER, true)),
                pageable,
                3
            ));

        mvc.perform(get("/api/users")
                .header("Authorization", "Bearer admin-token")
                .param("page", "1")
                .param("size", "2")
                .param("primarySortBy", "email")
                .param("ascending", "false"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.details.number")
                .value(1))
            .andExpect(jsonPath("$.data.details.totalElements")
                .value(3))
            .andExpect(jsonPath("$.data.details.totalPages")
                .value(2));

        verify(repository).findAll(pageable);
    }

    @ParameterizedTest
    @CsvSource({
        "page,-1",
        "size,0",
        "size,101",
        "primarySortBy,passwordHash",
        "secondarySortBy,invalid"
    })
    void invalidPaginationIsRejected(
        String parameter,
        String value
    ) throws Exception {

        mvc.perform(get("/api/users")
                .header("Authorization", "Bearer admin-token")
                .param(parameter, value))
            .andExpect(status().isBadRequest());

        verify(repository, never()).findAll(any());
    }
}
