package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public UserModel create(CreateUserArgs args) {
        if (repository.existsByLogin(args.getLogin())) {
            throw new IllegalFieldValueException(
                "User with login: '"
                    + args.getLogin()
                    + "' already exists."
            );
        }

        if (repository.existsByEmail(args.getEmail())) {
            throw new IllegalFieldValueException(
                "User with email: '"
                    + args.getEmail()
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
        if (!repository.existsById(args.getUserId())) {
            throw new ResourceNotFoundException(
                "User with id: '"
                    + args.getUserId()
                    + "' was not found."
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

    private void adminCountConventionCheck(UserRole newRole) {
        if (newRole.equals(UserRole.ADMIN)) {
            throw new IllegalFieldValueException(
                "Only one admin can exists."
            );
        }
    }
}
