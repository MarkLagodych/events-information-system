package cz.vut.iis26.eventsis.config.initialization;

import cz.vut.iis26.eventsis.domain.auth.AdminBootstrapArgs;

public interface AdminBootstrapMapper {

    AdminBootstrapArgs toArgs(String login, String email, String password);
}
