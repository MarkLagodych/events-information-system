package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.PatchUserRoleRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {

    UserModel save(CreateUserRepositoryArgs args);

    Optional<UserModel> findById(UUID id);

    Optional<UserModel> findByLogin(String login);

    Optional<UserModel> findByEmail(String email);

    List<UserModel> findAll();

    UserModel updateProfile(UpdateUserProfileRepositoryArgs args);

    void setActive(UUID id, boolean active);

    void patchRoleByAdmin(PatchUserRoleRepositoryArgs args);

    boolean existsById(UUID id);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
