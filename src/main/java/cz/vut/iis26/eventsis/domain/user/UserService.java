package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.user.args.ChangeUserRoleArgs;
import cz.vut.iis26.eventsis.domain.user.args.CreateUserArgs;
import cz.vut.iis26.eventsis.domain.user.args.PatchUserRoleRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileArgs;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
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
    @PreAuthorize("isAuthenticated()")
    public UserModel getMe() {
        return repository
            .findById(user.getId())
            .orElseThrow(
                () -> new ResourceNotFoundException("User not found.")
            );
    }

    @Transactional(readOnly = true)
    public UserModel getPublicProfile(UUID userId) {
        return repository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + userId + "' was not found."
            ));
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public Page<UserModel> getAll(Pageable pageable) {
        return repository.findAll(pageable);
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void setActive(UUID id, boolean active) {
        UserModel model = repository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + id + "' was not found."
            ));

        if (model.getRole() == UserRole.ADMIN) {
            throw new IllegalFieldValueException(
                "Administrator account cannot be deactivated "
                    + "or reactivated through this endpoint."
            );
        }

        repository.setActive(id, active);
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
    public UserModel updateProfile(UpdateUserProfileArgs args) {
        return applyProfileUpdate(args);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public UserModel updateMe(
        String email,
        String login,
        String password
    ) {
        return applyProfileUpdate(new UpdateUserProfileArgs(
            user.getId(),
            email,
            login,
            password
        ));
    }

    private UserModel applyProfileUpdate(UpdateUserProfileArgs args) {
        UserModel existing = repository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + args.getId() + "' was not found."
            ));

        if (args.getEmail() == null
            && args.getLogin() == null
            && args.getPassword() == null) {
            throw new IllegalFieldValueException(
                "No user profile changes specified."
            );
        }

        if (args.getEmail() != null && args.getEmail().isBlank()) {
            throw new IllegalFieldValueException(
                "Email cannot be blank."
            );
        }

        if (args.getLogin() != null && args.getLogin().isBlank()) {
            throw new IllegalFieldValueException(
                "Login cannot be blank."
            );
        }

        if (args.getPassword() != null) {
            validatePassword(args.getPassword());
        }

        if (args.getEmail() != null
            && !args.getEmail().equals(existing.getEmail())
            && repository.existsByEmail(args.getEmail())) {
            throw new ResourceConflictException(
                "Email already exists."
            );
        }

        if (args.getLogin() != null
            && !args.getLogin().equals(existing.getLogin())
            && repository.existsByLogin(args.getLogin())) {
            throw new ResourceConflictException(
                "Login already exists."
            );
        }

        String passwordHash = args.getPassword() != null
            ? passwordEncoder.encode(args.getPassword())
            : null;

        return repository.updateProfile(
            mapper.toUpdateProfileRepositoryArgs(
                args,
                passwordHash
            )
        );
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void updateRole(ChangeUserRoleArgs args) {
        UserModel model = repository
            .findById(args.getUserId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "User with id: '" + args.getUserId()
                    + "' was not found."
            ));

        if (model.getRole() == UserRole.ADMIN) {
            throw new IllegalFieldValueException(
                "Administrator role cannot be changed."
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

    private void validatePassword(String password) {
        if (password.isBlank()) {
            throw new IllegalFieldValueException(
                "Password cannot be blank."
            );
        }

        if (password.length() < 8) {
            throw new IllegalFieldValueException(
                "Password must contain at least 8 characters."
            );
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalFieldValueException(
                "Password cannot exceed 72 bytes."
            );
        }
    }

    private void adminCountConventionCheck(UserRole newRole) {
        if (newRole.equals(UserRole.ADMIN)) {
            throw new IllegalFieldValueException(
                "Only one admin can exist."
            );
        }
    }
}
