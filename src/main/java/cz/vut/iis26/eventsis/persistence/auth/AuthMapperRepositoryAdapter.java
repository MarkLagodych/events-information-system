package cz.vut.iis26.eventsis.persistence.auth;

import cz.vut.iis26.eventsis.domain.auth.AuthRepository;
import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import cz.vut.iis26.eventsis.persistence.user.UserJpaRepository;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AuthMapperRepositoryAdapter implements AuthRepository {

    private final UserJpaRepository repository;
    private final AuthPersistenceMapper mapper;

    public AuthMapperRepositoryAdapter(
        UserJpaRepository repository,
        AuthPersistenceMapper mapper
    ) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public AuthenticatedUserModel save(RegisterUserRepositoryArgs args) {
        UserEntity entity = mapper.fromRegisterArgs(args);
        if (entity == null) {
            throw new IllegalFieldValueException(
                "Invalid user values."
            );
        }

        return mapper.toAuthModel(repository.saveAndFlush(entity));
    }

    @Override
    public Optional<AuthenticatedUserModel> findByEmail(String email) {
        return repository
            .findByEmail(email)
            .map(mapper::toAuthModel);
    }

    @Override
    public Optional<AuthenticatedUserModel> findByLogin(String login) {
        return repository
            .findByLogin(login)
            .map(mapper::toAuthModel);
    }

    @Override
    public boolean existsByEmail(String email) {
        return repository.existsByEmail(email);
    }

    @Override
    public boolean existsByLogin(String login) {
        return repository.existsByLogin(login);
    }
}
