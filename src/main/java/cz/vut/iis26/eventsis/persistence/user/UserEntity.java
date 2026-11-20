package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.Objects;
import java.util.UUID;

@Getter
@Entity
@NoArgsConstructor
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(unique = true, nullable = false)
    private String login;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private UserRole role;

    @Column(nullable = false)
    private boolean active = true;

    public UserEntity(
        String email,
        String login,
        String passwordHash,
        UserRole role
    ) {
        this.email = Objects.requireNonNull(email,
            "'email' cannot be null.");
        this.login = Objects.requireNonNull(login,
            "'login' cannot be null.");
        this.passwordHash = Objects.requireNonNull(passwordHash,
            "'passwordHash' cannot be null.");
        this.role = Objects.requireNonNull(role,
            "'role' cannot be null.");
    }

    public void changeEmail(String email) {
        this.email = Objects.requireNonNull(email,
            "'email' cannot be null.");
    }

    public void changeLogin(String login) {
        this.login = Objects.requireNonNull(login,
            "'login' cannot be null.");
    }

    public void changePasswordHash(String passwordHash) {
        this.passwordHash = Objects.requireNonNull(passwordHash,
            "'passwordHash' cannot be null.");
    }

    public void changeRole(UserRole role) {
        this.role = Objects.requireNonNull(role,
            "'role' cannot be null.");
    }

    public void changeActive(boolean active) {
        this.active = active;
    }
}
