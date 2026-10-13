package cz.vut.iis26.eventsis.domain.auth;

import java.util.Optional;

public interface AuthRepository {

    AuthenticatedUserModel save(RegisterUserRepositoryArgs args);

    Optional<AuthenticatedUserModel> findByLogin(String login);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
