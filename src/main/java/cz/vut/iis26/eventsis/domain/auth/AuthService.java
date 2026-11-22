package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.auth.args.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.auth.mapper.AuthDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthenticatedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthRepository repository;
    private final AuthDomainMapper mapper;
    private final PasswordEncoder passwordEncoder;
    private final TokenGenerator tokenGenerator;

    public AuthService(
        AuthRepository repository,
        AuthDomainMapper mapper,
        PasswordEncoder passwordEncoder,
        TokenGenerator tokenGenerator
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
        this.tokenGenerator = tokenGenerator;
    }

    @Transactional
    public String register(RegisterUserArgs args) {
        if (repository.existsByLogin(args.getLogin())) {
            throw new IllegalFieldValueException("Login already exists.");
        }

        if (repository.existsByEmail(args.getEmail())) {
            throw new IllegalFieldValueException("Email already exists.");
        }

        String passwordHash = passwordEncoder.encode(args.getPassword());

        RegisterUserRepositoryArgs newUser = mapper.fromRegisterArgs(
            args,
            passwordHash,
            UserRole.USER
        );

        AuthenticatedUserModel user = repository.save(newUser);

        return tokenGenerator.generate(user);
    }

    @Transactional
    public String login(LoginUserArgs args) {
        if (args.getPassword() == null || args.getPassword().isBlank()) {
            throw new UnauthenticatedException("Invalid credentials.");
        }

        if ((args.getEmail() == null) == (args.getLogin() == null)) {
            throw new IllegalFieldValueException(
                "Exactly one of email or login must be provided."
            );
        }

        AuthenticatedUserModel user = (args.getEmail() != null
            ? repository.findByEmail(args.getEmail())
            : repository.findByLogin(args.getLogin()))
            .orElseThrow(
                () -> new UnauthenticatedException("Invalid credentials.")
            );

        boolean passwordMatches = passwordEncoder.matches(
            args.getPassword(),
            user.getHashedPassword()
        );

        if (!passwordMatches || !user.isActive()) {
            throw new UnauthenticatedException("Invalid credentials.");
        }

        return tokenGenerator.generate(user);
    }
}
