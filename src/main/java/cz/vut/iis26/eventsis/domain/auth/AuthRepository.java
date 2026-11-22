package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;

import java.util.Optional;

public interface AuthRepository {

    AuthenticatedUserModel save(RegisterUserRepositoryArgs args);

    Optional<AuthenticatedUserModel> findByEmail(String email);

    Optional<AuthenticatedUserModel> findByLogin(String login);

    boolean existsByEmail(String email);

    boolean existsByLogin(String login);
}
