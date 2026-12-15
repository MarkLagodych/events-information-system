package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.venue.args.*;
import cz.vut.iis26.eventsis.domain.venue.mapper.VenueDomainMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OTHER;
import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class VenueServiceTest {
    private static final Pageable PAGEABLE =
        PageRequest.of(1, 10, Sort.by("name", "id"));

    private VenueRepository repository;
    private VenueDomainMapper mapper;
    private CurrentUser user;
    private EventRepository events;
    private VenueService service;

    private VenueModel venue(ApprovalStatus status, java.util.UUID author) {
        return new VenueModel(
            5L,
            "Hall",
            "Address",
            null,
            status,
            null,
            author,
            null
        );
    }

    @BeforeEach void init() {
        repository = mock(VenueRepository.class);
        mapper = mock(VenueDomainMapper.class);
        user = mock(CurrentUser.class);
        events = mock(EventRepository.class);
        when(user.getId()).thenReturn(OWNER);
        service = new VenueService(repository, mapper, user, events);
    }

    @Test void publicListingOnlyReturnsApproved() {
        Page<ApprovedVenueModel> expected = Page.empty(PAGEABLE);

        when(repository.findAllApproved(PAGEABLE))
            .thenReturn(expected);

        assertSame(expected, service.getAllApproved(PAGEABLE));

        verify(repository).findAllApproved(PAGEABLE);
        verify(repository, never()).findAll(any(Pageable.class));
    }

    @Test void nonApprovedVenueIsNotVisibleThroughPublicGet() {
        assertThrows(ResourceNotFoundException.class,
            () -> service.getApproved(1L));
    }

    @Test void venueProposalUsesAuthenticatedUser() {
        var args = new CreateVenueArgs("Hall", "Address", null);
        service.createVenueTicket(args);
        verify(mapper).toCreateRepositoryArgs(OWNER, args);
    }

    @Test void userReadsOnlyOwnVenueRequests() {
        Page<VenueModel> expected = Page.empty(PAGEABLE);

        when(repository.findAllByProposedById(OWNER, PAGEABLE))
            .thenReturn(expected);

        assertSame(expected, service.getUserOrAll(
            new GetUserOrAllVenuesArgs(true, null),
            PAGEABLE
        ));

        verify(repository).findAllByProposedById(OWNER, PAGEABLE);
    }

    @Test void userReadsOnlyOwnVenueRequestsWithStatusFilter() {
        Page<VenueModel> expected = Page.empty(PAGEABLE);

        when(repository.findAllByProposedByIdAndStatus(
            OWNER, ApprovalStatus.PENDING, PAGEABLE
        )).thenReturn(expected);

        assertSame(expected, service.getUserOrAll(
            new GetUserOrAllVenuesArgs(true, ApprovalStatus.PENDING),
            PAGEABLE
        ));

        verify(repository).findAllByProposedByIdAndStatus(
            OWNER, ApprovalStatus.PENDING, PAGEABLE
        );
    }

    @Test void ordinaryUserCannotReadAllVenueRequests() {
        assertThrows(UnauthorizedException.class,
            () -> service.getUserOrAll(
                new GetUserOrAllVenuesArgs(false, null),
                PAGEABLE
            ));

        verify(repository, never()).findAll(any(Pageable.class));
        verify(repository, never()).findAllByStatus(
            any(), any(Pageable.class)
        );
    }

    @Test void moderatorCanReadAllVenueRequestsWithStatusFilter() {
        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN))
            .thenReturn(true);

        Page<VenueModel> expected = Page.empty(PAGEABLE);

        when(repository.findAllByStatus(ApprovalStatus.PENDING, PAGEABLE))
            .thenReturn(expected);

        assertSame(expected, service.getUserOrAll(
            new GetUserOrAllVenuesArgs(false, ApprovalStatus.PENDING),
            PAGEABLE
        ));

        verify(repository).findAllByStatus(
            ApprovalStatus.PENDING, PAGEABLE
        );
    }

    @Test void moderatorCanReadAllVenueRequestsWithoutStatusFilter() {
        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN))
            .thenReturn(true);

        Page<VenueModel> expected = Page.empty(PAGEABLE);

        when(repository.findAll(PAGEABLE)).thenReturn(expected);

        assertSame(expected, service.getUserOrAll(
            new GetUserOrAllVenuesArgs(false, null),
            PAGEABLE
        ));

        verify(repository).findAll(PAGEABLE);
    }

    @Test void foreignProposalCannotBeOpenedByOrdinaryUser() {
        when(repository.findById(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.PENDING, OTHER))
        );

        assertThrows(UnauthorizedException.class,
            () -> service.getVenue(5L));
    }

    @Test void ownerCanOpenOwnProposal() {
        when(repository.findById(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.PENDING, OWNER))
        );

        assertEquals(5L, service.getVenue(5L).getId());
    }

    @Test void moderatorCanOpenForeignProposal() {
        when(repository.findById(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.PENDING, OTHER))
        );

        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN))
            .thenReturn(true);

        assertEquals(5L, service.getVenue(5L).getId());
    }

    @Test void approvalCannotRepeat() {
        when(repository.findByIdForUpdate(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.APPROVED, OWNER))
        );

        assertThrows(ResourceConflictException.class,
            () -> service.approveVenue(5L));

        verify(repository, never()).approve(any());
    }

    @Test void approvalLocksPendingVenue() {
        when(repository.findByIdForUpdate(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.PENDING, OWNER))
        );

        service.approveVenue(5L);

        verify(repository).approve(any(ApproveVenueRepositoryArgs.class));
    }

    @Test void rejectionRequiresReason() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.rejectVenue(new RejectVenueArgs(5L, " ")));

        verify(repository, never()).reject(any());
    }

    @Test void rejectionRequiresPendingVenue() {
        when(repository.findByIdForUpdate(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.REJECTED, OWNER))
        );

        assertThrows(ResourceConflictException.class,
            () -> service.rejectVenue(new RejectVenueArgs(5L, "Outdated")));
    }

    @Test void updateCannotModifyStatusThroughPatch() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchVenue(new PatchVenueArgs(
                5L, "Title", null, null, ApprovalStatus.APPROVED, null
            )));

        verify(repository, never()).patch(any());
    }

    @Test void updateCannotModifyRejectionReasonThroughPatch() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchVenue(new PatchVenueArgs(
                5L, "Title", null, null, null, "reason"
            )));
    }

    @Test void cannotDeleteVenueReferencedByEvent() {
        when(repository.findByIdForUpdate(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.APPROVED, OWNER))
        );

        when(events.existsByVenueId(5L)).thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.deleteVenue(5L));

        verify(repository, never()).removeById(anyLong());
    }

    @Test void unreferencedVenueMayBeDeleted() {
        when(repository.findByIdForUpdate(5L)).thenReturn(
            Optional.of(venue(ApprovalStatus.APPROVED, OWNER))
        );

        service.deleteVenue(5L);

        verify(repository).removeById(5L);
    }
}
