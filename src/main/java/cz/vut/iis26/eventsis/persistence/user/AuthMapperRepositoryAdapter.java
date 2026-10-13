package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.AuthRepository;
import cz.vut.iis26.eventsis.domain.auth.AuthenticatedUserModel;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AuthMapperRepositoryAdapter implements AuthRepository {

    private final UserJpaRepository repository;
    private final UserPersistenceMapper mapper;

    public AuthMapperRepositoryAdapter(
        UserJpaRepository repository,
        UserPersistenceMapper mapper
    ) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public AuthenticatedUserModel save(RegisterUserRepositoryArgs args) {
        UserEntity entity = mapper.fromRegisterArgs(args);
        if (entity == null) {
            throw new IllegalArgumentException(
                "Invalid user values."
            );
        }

        return mapper.toAuthModel(repository.save(entity));
    }

    @Override
    public Optional<AuthenticatedUserModel> findByLogin(String login) {
        return repository
            .findByLogin(login)
            .map(mapper::toAuthModel);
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
