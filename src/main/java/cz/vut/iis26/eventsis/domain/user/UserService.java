package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository repository;
    private final CurrentUser user;
    private final UserDomainMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository repository,
        CurrentUser user,
        UserDomainMapper mapper,
        PasswordEncoder passwordEncoder
    ) {
        this.repository = repository;
        this.user = user;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserModel getMe() {
        return repository
            .findById(user.getId())
            .orElseThrow(
                () -> new ResourceNotFoundException("User not found.")
            );
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserModel> getAll() {
        return repository.findAll();
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public UserModel create(CreateUserArgs args) {
        if (repository.existsByEmail(args.getEmail())) {
            throw new IllegalFieldValueException(
                "User with email: '"
                    + args.getEmail()
                    + "' already exists."
            );
        }

        if (repository.existsByLogin(args.getLogin())) {
            throw new IllegalFieldValueException(
                "User with login: '"
                    + args.getLogin()
                    + "' already exists."
            );
        }

        adminCountConventionCheck(args.getRole());

        return repository.save(mapper.fromCreateArgs(
            args,
            passwordEncoder.encode(args.getPassword())
        ));
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void updateRole(ChangeUserRoleArgs args) {
        UserModel target = repository.findById(args.getUserId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + args.getUserId() + "' was not found."
            ));
        if (target.getRole() == UserRole.ADMIN) {
            throw new IllegalFieldValueException(
                "The administrator role cannot be changed."
            );
        }

        adminCountConventionCheck(args.getRole());

        repository.patchRoleByAdmin(
            new PatchUserRoleRepositoryArgs(
                args.getUserId(),
                args.getRole()
            )
        );
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void updateActive(UUID userId, boolean active) {
        UserModel target = repository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + userId + "' was not found."
            ));
        if (target.getRole() == UserRole.ADMIN) {
            throw new IllegalFieldValueException(
                "The administrator account cannot be deactivated."
            );
        }

        repository.patchActiveByAdmin(
            new PatchUserActiveRepositoryArgs(userId, active)
        );
    }

    private void adminCountConventionCheck(UserRole newRole) {
        if (newRole.equals(UserRole.ADMIN)) {
            throw new IllegalFieldValueException(
                "Only one admin can exists."
            );
        }
    }
}
