package cz.vut.iis26.eventsis.domain.user;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id",
    "login",
    "email",
    "role",
    "active"
})
public class UserModel {

    private final UUID id;
    private final String login;
    private final String email;
    private final UserRole role;
    private final boolean active;
}
