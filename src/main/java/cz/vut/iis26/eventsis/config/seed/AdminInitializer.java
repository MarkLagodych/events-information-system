package cz.vut.iis26.eventsis.config.seed;

import cz.vut.iis26.eventsis.domain.auth.AuthRepository;
import cz.vut.iis26.eventsis.domain.auth.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements ApplicationRunner {

    private static final String ADMIN_PASSWORD = "ADMIN";

    private final AuthRepository repository;
    private final PasswordEncoder encoder;

    public AdminInitializer(AuthRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    /**
     * Callback used to run the bean.
     *
     * @param args incoming application arguments
     */
    @Override
    public void run(@NonNull ApplicationArguments args) {
        if (repository.existsByLogin("ADMIN")) {
            return;
        }

        repository.save(
            new RegisterUserRepositoryArgs(
                "ADMIN",
                "admin@admin.sk",
                encoder.encode(ADMIN_PASSWORD),
                UserRole.ADMIN
            )
        );
    }
}
