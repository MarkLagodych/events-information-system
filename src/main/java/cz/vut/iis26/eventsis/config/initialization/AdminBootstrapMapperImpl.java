package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.auth.AdminBootstrapArgs;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapMapperImpl implements AdminBootstrapMapper {

    @Override
    public AdminBootstrapArgs toArgs(String login, String email, String password) {
        return new AdminBootstrapArgs(login, email, password);
    }
}
