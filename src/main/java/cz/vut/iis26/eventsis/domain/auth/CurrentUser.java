package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;

import java.util.UUID;

public interface CurrentUser {

    UUID getId();

    boolean hasAnyRole(UserRole... roles);
}
