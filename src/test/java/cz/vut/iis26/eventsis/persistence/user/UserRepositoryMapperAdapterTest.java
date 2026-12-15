package cz.vut.iis26.eventsis.persistence.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.user.UserService;
import cz.vut.iis26.eventsis.domain.user.args.UpdateUserProfileRepositoryArgs;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapperImpl;
import cz.vut.iis26.eventsis.http.user.dto.request.UpdateUserProfileRequestDto;
import cz.vut.iis26.eventsis.http.user.mapper.UserPresentationMapperImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class UserRepositoryMapperAdapterTest {
    private UserJpaRepository jpaRepository;
    private UserRepositoryMapperAdapter repository;
    private UserEntity entity;
    private BCryptPasswordEncoder encoder;
    private UserService service;
    private UserPresentationMapperImpl presentationMapper;

    @BeforeEach void setUp() {
        jpaRepository = mock(UserJpaRepository.class);

        repository = new UserRepositoryMapperAdapter(
            jpaRepository,
            new UserPersistenceMapperImpl()
        );

        encoder = new BCryptPasswordEncoder(4);

        entity = new UserEntity(
            "user@example.test",
            "testuser",
            encoder.encode("oldPassword123"),
            UserRole.USER
        );

        ReflectionTestUtils.setField(entity, "id", OTHER);

        when(jpaRepository.findById(OTHER))
            .thenReturn(Optional.of(entity));

        when(jpaRepository.saveAndFlush(any(UserEntity.class)))
            .thenAnswer(i -> i.getArgument(0, UserEntity.class));

        CurrentUser currentUser = mock(CurrentUser.class);

        when(currentUser.getId()).thenReturn(ADMIN);
        when(currentUser.hasAnyRole(UserRole.ADMIN)).thenReturn(true);

        service = new UserService(
            repository,
            currentUser,
            new UserDomainMapperImpl(),
            encoder
        );

        presentationMapper = new UserPresentationMapperImpl();
    }

    @Test void listingPreservesContentAndPaginationMetadata() {
        var pageable = PageRequest.of(1, 2, Sort.by("login", "id"));

        when(jpaRepository.findAll(pageable))
            .thenReturn(new PageImpl<>(List.of(entity), pageable, 3));

        var result = repository.findAll(pageable);

        assertEquals(1, result.getNumber());
        assertEquals(2, result.getSize());
        assertEquals(3L, result.getTotalElements());
        assertEquals(2, result.getTotalPages());
        assertEquals(OTHER, result.getContent().getFirst().getId());
        assertEquals(entity.getEmail(), result.getContent().getFirst().getEmail());

        verify(jpaRepository).findAll(pageable);
        verify(jpaRepository, never()).findAll();
    }

    @Test void passwordHashIsUpdatedInEntity() {
        String newHash = encoder.encode("newPassword123");

        repository.updateProfile(new UpdateUserProfileRepositoryArgs(
            OTHER, null, null, newHash
        ));

        assertEquals(newHash, entity.getPasswordHash());

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void passwordOnlyUpdatePreservesEmailLoginRoleAndActiveState() {
        entity.changeRole(UserRole.MODERATOR);
        entity.setActive(false);

        String newHash = encoder.encode("newPassword123");

        var result = repository.updateProfile(
            new UpdateUserProfileRepositoryArgs(
                OTHER, null, null, newHash
            )
        );

        assertAll(
            () -> assertEquals(OTHER, entity.getId()),
            () -> assertEquals("user@example.test", entity.getEmail()),
            () -> assertEquals("testuser", entity.getLogin()),
            () -> assertEquals(UserRole.MODERATOR, entity.getRole()),
            () -> assertFalse(entity.isActive()),
            () -> assertEquals(newHash, entity.getPasswordHash()),

            () -> assertEquals(OTHER, result.getId()),
            () -> assertEquals("user@example.test", result.getEmail()),
            () -> assertEquals("testuser", result.getLogin()),
            () -> assertEquals(UserRole.MODERATOR, result.getRole()),
            () -> assertFalse(result.isActive())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void nullPasswordHashPreservesExistingPassword() {
        String originalHash = entity.getPasswordHash();

        repository.updateProfile(new UpdateUserProfileRepositoryArgs(
            OTHER, "updated@example.test", "updated", null
        ));

        assertAll(
            () -> assertEquals("updated@example.test", entity.getEmail()),
            () -> assertEquals("updated", entity.getLogin()),
            () -> assertEquals(originalHash, entity.getPasswordHash())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void allProfileFieldsCanBeUpdatedTogether() {
        String newHash = encoder.encode("newPassword123");

        var result = repository.updateProfile(
            new UpdateUserProfileRepositoryArgs(
                OTHER,
                "updated@example.test",
                "updated",
                newHash
            )
        );

        assertAll(
            () -> assertEquals("updated@example.test", entity.getEmail()),
            () -> assertEquals("updated", entity.getLogin()),
            () -> assertEquals(newHash, entity.getPasswordHash()),
            () -> assertEquals("updated@example.test", result.getEmail()),
            () -> assertEquals("updated", result.getLogin())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void updatingMissingUserDoesNotPersistAnything() {
        when(jpaRepository.findById(OWNER))
            .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
            () -> repository.updateProfile(
                new UpdateUserProfileRepositoryArgs(
                    OWNER, null, null, "NEW_HASH"
                )
            ));

        verify(jpaRepository, never()).saveAndFlush(any());
    }

    @Test void passwordPatchUsesRealBCryptEncoding() {
        String oldHash = entity.getPasswordHash();

        var dto = new UpdateUserProfileRequestDto(
            null, null, "newPassword123"
        );

        var args = presentationMapper.fromUpdateProfileDto(OTHER, dto);

        var result = service.updateProfile(args);

        String newHash = entity.getPasswordHash();

        assertAll(
            () -> assertNotEquals(oldHash, newHash),
            () -> assertNotEquals("newPassword123", newHash),
            () -> assertTrue(
                encoder.matches("newPassword123", newHash)
            ),
            () -> assertFalse(
                encoder.matches("oldPassword123", newHash)
            ),
            () -> assertEquals(OTHER, result.getId()),
            () -> assertEquals("testuser", result.getLogin()),
            () -> assertEquals("user@example.test", result.getEmail())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void profilePatchWithoutPasswordPreservesRealBCryptHash() {
        String originalHash = entity.getPasswordHash();

        var dto = new UpdateUserProfileRequestDto(
            "updated@example.test", "updated", null
        );

        service.updateProfile(
            presentationMapper.fromUpdateProfileDto(OTHER, dto)
        );

        assertAll(
            () -> assertEquals(originalHash, entity.getPasswordHash()),
            () -> assertTrue(encoder.matches(
                "oldPassword123", entity.getPasswordHash()
            )),
            () -> assertEquals("updated@example.test", entity.getEmail()),
            () -> assertEquals("updated", entity.getLogin())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void completeProfilePatchUsesRealMappersAndBCrypt() {
        var dto = new UpdateUserProfileRequestDto(
            "updated@example.test",
            "updated",
            "newPassword123"
        );

        var result = service.updateProfile(
            presentationMapper.fromUpdateProfileDto(OTHER, dto)
        );

        assertAll(
            () -> assertEquals("updated@example.test", entity.getEmail()),
            () -> assertEquals("updated", entity.getLogin()),
            () -> assertTrue(encoder.matches(
                "newPassword123", entity.getPasswordHash()
            )),
            () -> assertFalse(encoder.matches(
                "oldPassword123", entity.getPasswordHash()
            )),
            () -> assertEquals("updated@example.test", result.getEmail()),
            () -> assertEquals("updated", result.getLogin())
        );

        verify(jpaRepository).saveAndFlush(entity);
    }

    @Test void updatingPasswordDoesNotStoreRawPassword() {
        var dto = new UpdateUserProfileRequestDto(
            null, null, "newPassword123"
        );

        service.updateProfile(
            presentationMapper.fromUpdateProfileDto(OTHER, dto)
        );

        verify(jpaRepository).saveAndFlush(argThat(saved ->
            !saved.getPasswordHash().equals("newPassword123")
                && encoder.matches(
                "newPassword123", saved.getPasswordHash()
            )
        ));
    }
}
