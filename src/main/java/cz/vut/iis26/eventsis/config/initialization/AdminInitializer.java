package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.auth.AdminBootstrapService;
import org.jspecify.annotations.NonNull;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
    name = "app.admin.enabled",
    havingValue = "true"
)
public class AdminInitializer implements ApplicationRunner {

    private final String login;
    private final String email;
    private final String password;

    private final AdminBootstrapService service;
    private final AdminBootstrapMapper mapper;

    public AdminInitializer(
        @Value("${app.admin.login}") String login,
        @Value("${app.admin.email}") String email,
        @Value("${app.admin.password}") String password,
        AdminBootstrapService service,
        AdminBootstrapMapper mapper
    ) {
        this.login = login;
        this.email = email;
        this.password = password;
        this.service = service;
        this.mapper = mapper;
    }

    /**
     * Callback used to run the bean.
     *
     * @param args incoming application arguments
     */
    @Override
    public void run(@NonNull ApplicationArguments args) {
        service.ensureAdminExists(mapper.toArgs(login, email, password));
    }
}
