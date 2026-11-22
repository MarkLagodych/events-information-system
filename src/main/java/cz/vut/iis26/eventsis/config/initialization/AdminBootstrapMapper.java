package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.auth.args.AdminBootstrapArgs;

public interface AdminBootstrapMapper {

    AdminBootstrapArgs toArgs(String email, String login, String password);
}
