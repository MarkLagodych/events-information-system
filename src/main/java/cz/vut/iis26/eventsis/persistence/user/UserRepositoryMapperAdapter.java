package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.user.*;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.PatchUserRoleRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
public class UserRepositoryMapperAdapter implements UserRepository {

    private final UserJpaRepository repository;
    private final UserPersistenceMapper mapper;

    public UserRepositoryMapperAdapter(
        UserJpaRepository repository,
        UserPersistenceMapper mapper
    ) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public UserModel save(CreateUserRepositoryArgs args) {
        UserEntity entity = repository.save(mapper.fromCreateArgs(args));

        return mapper.toModel(entity);
    }

    @Override
    public Optional<UserModel> findById(UUID id) {
        return repository
            .findById(id)
            .map(mapper::toModel);
    }

    @Override
    public Page<UserModel> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::toModel);
    }

    @Override
    public UserModel updateProfile(UpdateUserProfileRepositoryArgs args) {
        UserEntity entity = repository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + args.getId() + "' was not found."
            ));

        if (args.getEmail() != null) {
            entity.changeEmail(args.getEmail());
        }

        if (args.getLogin() != null) {
            entity.changeLogin(args.getLogin());
        }

        if (args.getPasswordHash() != null) {
            entity.changePasswordHash(args.getPasswordHash());
        }

        return mapper.toModel(repository.saveAndFlush(entity));
    }

    @Override
    public void setActive(UUID id, boolean active) {
        UserEntity entity = repository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + id + "' was not found."
            ));

        entity.setActive(active);

        repository.saveAndFlush(entity);
    }

    @Override
    public void patchRoleByAdmin(PatchUserRoleRepositoryArgs args) {
        UserEntity existing = repository
            .findById(args.getId())
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "User with id: '"
                        + args.getId()
                        + "' was not found."
                )
            );

        existing.changeRole(args.getRole());

        repository.saveAndFlush(existing);
    }

    @Override
    public boolean existsByLogin(String login) {
        return repository.existsByLogin(login);
    }

    @Override
    public boolean existsByEmail(String email) {
        return repository.existsByEmail(email);
    }
}
