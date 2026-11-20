package cz.vut.iis26.eventsis.domain.user;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

public interface UserRepository {

    UserModel save(CreateUserRepositoryArgs args);

    Optional<UserModel> findById(UUID id);

    Optional<UserModel> findByLogin(String login);

    Optional<UserModel> findByEmail(String email);

    List<UserModel> findAll();

    void patchRoleByAdmin(PatchUserRoleRepositoryArgs args);

    void patchActiveByAdmin(PatchUserActiveRepositoryArgs args);

    boolean existsById(UUID id);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
