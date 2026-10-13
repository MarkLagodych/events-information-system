package cz.vut.iis26.eventsis.domain.auth;

import java.util.Optional;

public interface AuthRepository {

    UserModel save(RegisterUserRepositoryArgs args);

    Optional<UserModel> findByLogin(String login);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
