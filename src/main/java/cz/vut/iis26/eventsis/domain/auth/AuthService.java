package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthRepository repository;
    private final AuthDomainMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
        AuthRepository repository,
        AuthDomainMapper mapper,
        PasswordEncoder passwordEncoder
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
    }

    public String register(RegisterUserArgs args) {
        if (repository.existsByLogin(args.getLogin())) {
            throw new IllegalFieldValueException(
                "User with given login already exists."
            );
        }

        if (repository.existsByEmail(args.getEmail())) {
            throw new IllegalFieldValueException(
                "User with given email already exists."
            );
        }

        String passwordHash = passwordEncoder.encode(args.getPassword());

        RegisterUserRepositoryArgs newUser = mapper.fromRegisterArgs(
            args,
            passwordHash,
            UserRole.USER
        );

        return repository.save(newUser);
    }
}
