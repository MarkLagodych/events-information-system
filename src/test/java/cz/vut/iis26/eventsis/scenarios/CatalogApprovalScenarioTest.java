package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.category.*;
import cz.vut.iis26.eventsis.domain.category.args.*;
import cz.vut.iis26.eventsis.domain.category.mapper.CategoryDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.venue.*;
import cz.vut.iis26.eventsis.domain.venue.args.*;
import cz.vut.iis26.eventsis.domain.venue.mapper.VenueDomainMapperImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.*;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Multi-step catalog moderation and dependencies against stateful repository-port fakes. */
class CatalogApprovalScenarioTest {
    private EventWorkflowFixture f;
    private CategoryService categoryService;
    private VenueService venueService;
    private long nextCategoryId;
    private long nextVenueId;

    @BeforeEach void setUp() {
        f = new EventWorkflowFixture();
        nextCategoryId = 10;
        nextVenueId = 20;
        categoryService = new CategoryService(f.categoryRepo, new CategoryDomainMapperImpl(), f.currentUser, f.eventRepo);
        venueService = new VenueService(f.venueRepo, new VenueDomainMapperImpl(), f.currentUser, f.eventRepo);

        when(f.categoryRepo.findByIdForUpdate(anyLong())).thenAnswer(i -> Optional.ofNullable(f.categories.get(i.getArgument(0))));
        when(f.categoryRepo.findByIdAndAuthorId(anyLong(), any())).thenAnswer(i -> {
            CategoryModel c = f.categories.get(i.getArgument(0));
            return c != null && c.getProposedById().equals(i.getArgument(1)) ? Optional.of(c) : Optional.empty();
        });
        when(f.categoryRepo.existsByParentId(anyLong())).thenAnswer(i -> f.categories.values().stream()
                .anyMatch(c -> Objects.equals(c.getParentId(), i.getArgument(0))));
        when(f.categoryRepo.save(any())).thenAnswer(i -> {
            CreateCategoryRepositoryArgs a = i.getArgument(0);
            CategoryModel c = new CategoryModel(nextCategoryId++, a.getName(), ApprovalStatus.PENDING,
                    a.getParentId(), a.getProposedById());
            f.categories.put(c.getId(), c);
            return c;
        });
        when(f.categoryRepo.patch(any())).thenAnswer(i -> {
            PatchCategoryRepositoryArgs a = i.getArgument(0);
            CategoryModel old = f.categories.get(a.getId());
            CategoryModel c = new CategoryModel(old.getId(), old.getName(), a.getStatus(),
                    old.getParentId(), old.getProposedById());
            f.categories.put(c.getId(), c);
            return c;
        });
        doAnswer(i -> {
            RejectCategoryRepositoryArgs a = i.getArgument(0);
            CategoryModel old = f.categories.get(a.getId());
            f.categories.put(old.getId(), new CategoryModel(old.getId(), old.getName(),
                    ApprovalStatus.REJECTED, old.getParentId(), old.getProposedById()));
            return null;
        }).when(f.categoryRepo).reject(any());
        when(f.categoryRepo.update(any())).thenAnswer(i -> {
            UpdateCategoryRepositoryArgs a = i.getArgument(0);
            CategoryModel old = f.categories.get(a.getId());
            CategoryModel c = new CategoryModel(old.getId(),
                    a.getName() != null ? a.getName() : old.getName(), old.getStatus(),
                    a.isRemoveParent() ? null : a.getParentId() != null ? a.getParentId() : old.getParentId(),
                    old.getProposedById());
            f.categories.put(c.getId(), c);
            return c;
        });
        doAnswer(i -> { f.categories.remove((Long) i.getArgument(0)); return null; })
                .when(f.categoryRepo).removeById(anyLong());

        when(f.venueRepo.findByIdForUpdate(anyLong())).thenAnswer(i -> Optional.ofNullable(f.venues.get(i.getArgument(0))));
        when(f.venueRepo.findApprovedById(anyLong())).thenAnswer(i -> {
            VenueModel v = f.venues.get(i.getArgument(0));
            return v != null && v.getStatus() == ApprovalStatus.APPROVED ? Optional.of(toApproved(v)) : Optional.empty();
        });
        when(f.venueRepo.save(any())).thenAnswer(i -> {
            CreateVenueRepositoryArgs a = i.getArgument(0);
            VenueModel v = new VenueModel(nextVenueId++, a.getName(), a.getAddress(), a.getDescription(),
                    ApprovalStatus.PENDING, null, a.getProposedById(), null);
            f.venues.put(v.getId(), v);
            return new CreatedVenueModel(v.getId(), v.getName(), v.getAddress(), v.getDescription(),
                    v.getStatus(), v.getProposedById());
        });
        when(f.venueRepo.approve(any())).thenAnswer(i -> {
            ApproveVenueRepositoryArgs a = i.getArgument(0);
            VenueModel old = f.venues.get(a.getId());
            VenueModel updated = new VenueModel(old.getId(), old.getName(), old.getAddress(), old.getDescription(),
                    ApprovalStatus.APPROVED, null, old.getProposedById(), a.getReviewedById());
            f.venues.put(updated.getId(), updated);
            return toApproved(updated);
        });
        doAnswer(i -> {
            RejectVenueRepositoryArgs a = i.getArgument(0);
            VenueModel v = f.venues.get(a.getId());
            f.venues.put(v.getId(), new VenueModel(v.getId(), v.getName(), v.getAddress(), v.getDescription(),
                    ApprovalStatus.REJECTED, a.getRejectionReason(), v.getProposedById(), a.getReviewedById()));
            return null;
        }).when(f.venueRepo).reject(any());
        doAnswer(i -> { f.venues.remove((Long) i.getArgument(0)); return null; })
                .when(f.venueRepo).removeById(anyLong());
    }

    private ApprovedVenueModel toApproved(VenueModel v) {
        return new ApprovedVenueModel(v.getId(), v.getName(), v.getAddress(), v.getDescription(),
                v.getStatus(), v.getProposedById(), v.getReviewedById());
    }
    private CategoryModel proposeCategory(String name, Long parentId) {
        f.asOrganizer();
        return categoryService.createCategory(new CreateCategoryArgs(name, parentId));
    }
    private CreatedVenueModel proposeVenue() {
        f.asOrganizer();
        return venueService.createVenueTicket(new CreateVenueArgs("Auditorium", "Main Street 5", null));
    }

    @Test void categoryProposalNotVisibleToPublicUntilModerationApproval() {
        var c = proposeCategory("Seminar", 3L);
        assertEquals(ApprovalStatus.PENDING, c.getStatus());
        assertEquals(1, categoryService.getAllApproved().size()); // existing category only
        f.asModerator();
        categoryService.approveCategory(c.getId());
        assertEquals(ApprovalStatus.APPROVED, f.categories.get(c.getId()).getStatus());
        assertEquals(2, categoryService.getAllApproved().size());
    }

    @Test void categoryChildCanBeProposedOnlyAfterParentApproved() {
        var parent = proposeCategory("Workshops", 3L);
        assertThrows(IllegalFieldValueException.class,
                () -> proposeCategory("Advanced", parent.getId()));
        f.asModerator();
        categoryService.approveCategory(parent.getId());
        var child = proposeCategory("Advanced", parent.getId());
        assertEquals(parent.getId(), child.getParentId());
        assertEquals(ApprovalStatus.PENDING, child.getStatus());
    }

    @Test void pendingCategoryCannotBeApprovedIfParentStatusChanges() {
        var child = proposeCategory("Seminar", 3L);
        f.categories.put(3L, new CategoryModel(3L, "Education", ApprovalStatus.REJECTED, null, OWNER));
        f.asModerator();
        assertThrows(ResourceConflictException.class, () -> categoryService.approveCategory(child.getId()));
        assertEquals(ApprovalStatus.PENDING, f.categories.get(child.getId()).getStatus());
        f.categories.put(3L, new CategoryModel(3L, "Education", ApprovalStatus.APPROVED, null, OWNER));
        categoryService.approveCategory(child.getId());
        assertEquals(ApprovalStatus.APPROVED, f.categories.get(child.getId()).getStatus());
    }

    @Test void rejectedCategoryCannotBeApprovedWithoutNewProposal() {
        var c = proposeCategory("Wrong", null);
        f.asModerator();
        categoryService.rejectCategory(new RejectCategoryArgs(c.getId(), "Not a category"));
        assertEquals(ApprovalStatus.REJECTED, f.categories.get(c.getId()).getStatus());
        assertThrows(ResourceConflictException.class, () -> categoryService.approveCategory(c.getId()));
        assertEquals(ApprovalStatus.REJECTED, f.categories.get(c.getId()).getStatus());
        var corrected = proposeCategory("Valid", null);
        f.asModerator();
        categoryService.approveCategory(corrected.getId());
        assertEquals(ApprovalStatus.APPROVED, f.categories.get(corrected.getId()).getStatus());
    }

    @Test void hierarchyCycleForbiddenAndExistingParentRemains() {
        var a = proposeCategory("A", 3L);
        f.asModerator();
        categoryService.approveCategory(a.getId());
        var b = proposeCategory("B", a.getId());
        f.asModerator();
        categoryService.approveCategory(b.getId());
        assertThrows(ResourceConflictException.class,
                () -> categoryService.updateCategory(new UpdateCategoryArgs(a.getId(), null, b.getId(), null)));
        assertEquals(3L, f.categories.get(a.getId()).getParentId());
        assertEquals(a.getId(), f.categories.get(b.getId()).getParentId());
    }

    @Test void cannotDeleteParentWhileChildExistsThenCanAfterChildRemoved() {
        var parent = proposeCategory("Parent", null);
        f.asModerator();
        categoryService.approveCategory(parent.getId());
        var child = proposeCategory("Child", parent.getId());
        f.asModerator();
        categoryService.approveCategory(child.getId());
        assertThrows(ResourceConflictException.class, () -> categoryService.deleteCategory(parent.getId()));
        categoryService.deleteCategory(child.getId());
        categoryService.deleteCategory(parent.getId());
        assertFalse(f.categories.containsKey(parent.getId()));
    }

    @Test void categoryWithEventCannotBeDeletedEvenAfterApproval() {
        var proposed = proposeCategory("Talks", null);
        f.asModerator();
        categoryService.approveCategory(proposed.getId());
        f.asOrganizer();
        Instant start = Instant.now().plusSeconds(360_000);
        f.eventService.createEventTicket(new CreateEventArgs("Event", null, start,
                start.plusSeconds(7200), null, false, null, proposed.getId(), 4L));
        f.asModerator();
        assertThrows(ResourceConflictException.class, () -> categoryService.deleteCategory(proposed.getId()));
        assertTrue(f.categories.containsKey(proposed.getId()));
    }

    @Test void removingParentThenDeletingFormerParentPreservesChildCategory() {
        var parent = proposeCategory("Top", null);
        f.asModerator();
        categoryService.approveCategory(parent.getId());
        var child = proposeCategory("Leaf", parent.getId());
        f.asModerator();
        categoryService.approveCategory(child.getId());
        categoryService.updateCategory(new UpdateCategoryArgs(child.getId(), null, null, true));
        assertNull(f.categories.get(child.getId()).getParentId());
        categoryService.deleteCategory(parent.getId());
        assertEquals(ApprovalStatus.APPROVED, f.categories.get(child.getId()).getStatus());
    }

    @Test void venueProposalModerationApprovalAndPublicLookup() {
        var v = proposeVenue();
        assertEquals(ApprovalStatus.PENDING, v.getStatus());
        assertEquals("Auditorium", v.getName());
        assertEquals("Main Street 5", v.getAddress());
        assertThrows(ResourceNotFoundException.class, () -> venueService.getApproved(v.getId()));
        f.asModerator();
        assertEquals(ApprovalStatus.APPROVED, venueService.approveVenue(v.getId()).getStatus());
        assertNotNull(venueService.getApproved(v.getId()));
    }

    @Test void rejectedVenueCannotBeApprovedAfterRejection() {
        var v = proposeVenue();
        f.asModerator();
        venueService.rejectVenue(new RejectVenueArgs(v.getId(), "Address issue"));
        assertEquals(ApprovalStatus.REJECTED, f.venues.get(v.getId()).getStatus());
        assertThrows(ResourceConflictException.class, () -> venueService.approveVenue(v.getId()));
        assertThrows(ResourceNotFoundException.class, () -> venueService.getApproved(v.getId()));
    }

    @Test void pendingVenueCannotBeUsedForEventThenCanAfterApproval() {
        var v = proposeVenue();
        f.asOrganizer();
        Instant start = Instant.now().plusSeconds(360_000);
        var args = new CreateEventArgs("Talk", "Desc", start, start.plusSeconds(7200), 10,
                false, null, 3L, v.getId());
        assertThrows(ResourceConflictException.class, () -> f.eventService.createEventTicket(args));
        f.asModerator();
        venueService.approveVenue(v.getId());
        f.asOrganizer();
        assertEquals(v.getId(), f.eventService.createEventTicket(args).getVenueId());
    }

    @Test void venueInUseCannotBeDeletedUntilEventRemoved() {
        var v = proposeVenue();
        f.asModerator();
        venueService.approveVenue(v.getId());
        f.asOrganizer();
        Instant start = Instant.now().plusSeconds(360_000);
        long eventId = f.eventService.createEventTicket(new CreateEventArgs("Talk", null, start,
                start.plusSeconds(7200), 5, false, null, 3L, v.getId())).getId();
        f.asModerator();
        assertThrows(ResourceConflictException.class, () -> venueService.deleteVenue(v.getId()));
        f.asOrganizer();
        f.eventService.deleteEvent(eventId);
        f.asModerator();
        venueService.deleteVenue(v.getId());
        assertFalse(f.venues.containsKey(v.getId()));
    }

    @Test void foreignProposerCannotSeeOthersPendingVenueButModeratorCan() {
        var v = proposeVenue();
        f.asAttendee();
        assertThrows(UnauthorizedException.class, () -> venueService.getVenue(v.getId()));
        f.asModerator();
        assertEquals(v.getId(), venueService.getVenue(v.getId()).getId());
        f.asOrganizer();
        assertEquals(v.getId(), venueService.getVenue(v.getId()).getId());
    }

    @Test void foreignProposerCannotSeeOthersPendingCategoryButModeratorCan() {
        var c = proposeCategory("Waiting", null);
        f.asAttendee();
        assertThrows(ResourceNotFoundException.class, () -> categoryService.getCategory(c.getId()));
        f.asModerator();
        assertEquals(c.getId(), categoryService.getCategory(c.getId()).getId());
        f.asOrganizer();
        assertEquals(c.getId(), categoryService.getCategory(c.getId()).getId());
    }
}
