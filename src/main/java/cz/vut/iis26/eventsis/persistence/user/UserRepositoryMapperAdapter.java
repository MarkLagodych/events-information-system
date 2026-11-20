package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.user.CreateUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.PatchUserRoleRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.PatchUserActiveRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.UserModel;
import cz.vut.iis26.eventsis.domain.user.UserRepository;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.List;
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
    public Optional<UserModel> findByLogin(String login) {
        return repository
            .findByLogin(login)
            .map(mapper::toModel);
    }

    @Override
    public Optional<UserModel> findByEmail(String email) {
        return repository
            .findByEmail(email)
            .map(mapper::toModel);
    }

    @Override
    public List<UserModel> findAll() {
        return repository.findAll().stream().map(mapper::toModel).toList();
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
    public void patchActiveByAdmin(PatchUserActiveRepositoryArgs args) {
        UserEntity existing = repository
            .findById(args.getId())
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "User with id: '" + args.getId() + "' was not found."
                )
            );

        existing.changeActive(args.isActive());
        repository.saveAndFlush(existing);
    }

    @Override
    public boolean existsById(UUID id) {
        return repository.existsById(id);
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
