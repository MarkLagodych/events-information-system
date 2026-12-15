package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.PatchUserRoleRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository {

    UserModel save(CreateUserRepositoryArgs args);

    Optional<UserModel> findById(UUID id);

    Page<UserModel> findAll(Pageable pageable);

    UserModel updateProfile(UpdateUserProfileRepositoryArgs args);

    void setActive(UUID id, boolean active);

    void patchRoleByAdmin(PatchUserRoleRepositoryArgs args);

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}
