package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.AuthRepository;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;
import org.springframework.stereotype.Component;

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
    public String save(RegisterUserRepositoryArgs args) {
        // TODO: should jwt creation be here or in domain layer?
        UserEntity entity = repository.save(mapper.fromRegisterArgs(args));

        return "";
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
