package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.auth.args.AdminBootstrapArgs;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapMapperImpl implements AdminBootstrapMapper {

    @Override
    public AdminBootstrapArgs toArgs(String email, String login, String password) {
        return new AdminBootstrapArgs(email, login, password);
    }
}
