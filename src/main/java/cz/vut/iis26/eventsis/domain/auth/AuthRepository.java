package cz.vut.iis26.eventsis.domain.auth;

public interface AuthRepository {

    String save(RegisterUserRepositoryArgs args);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
