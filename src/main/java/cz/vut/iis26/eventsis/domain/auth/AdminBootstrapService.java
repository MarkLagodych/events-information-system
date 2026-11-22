package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.auth.args.AdminBootstrapArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminBootstrapService {

    private final AuthRepository repository;
    private final PasswordEncoder encoder;

    public AdminBootstrapService(AuthRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    @Transactional
    public void ensureAdminExists(AdminBootstrapArgs args) {
        AuthenticatedUserModel user = repository
            .findByLogin(args.getLogin())
            .orElse(null);

        if (user != null) {
            if (
                user.getRole() != UserRole.ADMIN
                    || !user.isActive()
            ) {
                throw new IllegalStateException(
                    "Bootstrap login is occupied by an inactive "
                        + "or non-admin account."
                );
            }

            return;
        }

        if (
            args.getLogin().isBlank()
                || args.getEmail().isBlank()
                || args.getPassword().isBlank()
                || !args.getEmail().contains("@")
        ) {
            throw new IllegalStateException(
                "Bootstrap admin login, email and password must be configured."
            );
        }

        if (repository.existsByEmail(args.getEmail())) {
            throw new IllegalStateException(
                "Bootstrap admin email is already used by another account."
            );
        }

        if (repository.existsByLogin(args.getLogin())) {
            throw new IllegalStateException(
                "Bootstrap admin login is already used by another account."
            );
        }

        repository.save(
            new RegisterUserRepositoryArgs(
                args.getEmail(),
                args.getLogin(),
                encoder.encode(args.getPassword()),
                UserRole.ADMIN
            )
        );
    }
}
