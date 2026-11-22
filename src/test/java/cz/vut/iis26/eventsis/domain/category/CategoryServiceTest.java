package cz.vut.iis26.eventsis.domain.category;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.args.*;
import cz.vut.iis26.eventsis.domain.category.mapper.CategoryDomainMapper;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CategoryServiceTest {
    private CategoryRepository repository;
    private CategoryDomainMapper mapper;
    private CurrentUser user;
    private EventRepository eventRepository;
    private CategoryService service;

    private CategoryModel category(long id, ApprovalStatus status, Long parentId) {
        return new CategoryModel(id, "Category", status, parentId, OWNER);
    }

    @BeforeEach void init() {
        repository = mock(CategoryRepository.class);
        mapper = mock(CategoryDomainMapper.class);
        user = mock(CurrentUser.class);
        eventRepository = mock(EventRepository.class);
        when(user.getId()).thenReturn(OWNER);
        service = new CategoryService(repository, mapper, user, eventRepository);
    }

    @Test void publicListingOnlyReadsApprovedCategories() {
        service.getAllApproved();
        verify(repository).findAllApproved();
        verify(repository, never()).findAll();
    }

    @Test void categoryCreationRejectsMissingName() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.createCategory(new CreateCategoryArgs(null, null)));
        verify(repository, never()).save(any());
    }

    @Test void newSubcategoryRequiresExistingParent() {
        assertThrows(ResourceNotFoundException.class,
            () -> service.createCategory(new CreateCategoryArgs("Child", 42L)));
        verify(repository, never()).save(any());
    }

    @Test void newSubcategoryRequiresApprovedParent() {
        when(repository.findById(42L)).thenReturn(Optional.of(category(42L, ApprovalStatus.PENDING, null)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.createCategory(new CreateCategoryArgs("Child", 42L)));
        verify(repository, never()).save(any());
    }

    @Test void newSubcategoryWithApprovedParentIsAccepted() {
        when(repository.findById(42L)).thenReturn(Optional.of(category(42L, ApprovalStatus.APPROVED, null)));
        assertDoesNotThrow(() -> service.createCategory(new CreateCategoryArgs("Child", 42L)));
        verify(mapper).fromCreateArgs(eq(OWNER), any(CreateCategoryArgs.class));
    }

    @Test void userCanListOwnRequests() {
        service.getUserOrAll(new GetUserOrAllCategoriesArgs(true, null));
        verify(repository).findAllByProposedById(OWNER);
    }

    @Test void userCanFilterOwnRequestsByStatus() {
        service.getUserOrAll(new GetUserOrAllCategoriesArgs(true, ApprovalStatus.REJECTED));
        verify(repository).findAllByProposedByIdAndStatus(OWNER, ApprovalStatus.REJECTED);
    }

    @Test void ordinaryUserCannotListAllRequests() {
        assertThrows(UnauthorizedException.class,
            () -> service.getUserOrAll(new GetUserOrAllCategoriesArgs(false, null)));
        verify(repository, never()).findAll();
    }

    @Test void moderatorMayListAllRequests() {
        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)).thenReturn(true);
        service.getUserOrAll(new GetUserOrAllCategoriesArgs(false, null));
        verify(repository).findAll();
    }

    @Test void userCanOnlyReadOwnNonPublicCategoryRequest() {
        when(repository.findByIdAndAuthorId(5L, OWNER)).thenReturn(Optional.of(category(5L, ApprovalStatus.PENDING, null)));
        assertEquals(5L, service.getCategory(5L).getId());
        verify(repository, never()).findById(5L);
    }

    @Test void categoryApprovalRequiresPendingStatus() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(ResourceConflictException.class, () -> service.approveCategory(5L));
        verify(repository, never()).patch(any());
    }

    @Test void categoryApprovalRequiresApprovedParent() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.PENDING, 9L)));
        when(repository.findById(9L)).thenReturn(Optional.of(category(9L, ApprovalStatus.REJECTED, null)));
        assertThrows(ResourceConflictException.class, () -> service.approveCategory(5L));
        verify(repository, never()).patch(any());
    }

    @Test void categoryApprovalUsesRowLockAndRecordsReviewer() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.PENDING, null)));
        service.approveCategory(5L);
        verify(mapper).toPatchRepositoryArgs(5L, ApprovalStatus.APPROVED, OWNER);
    }

    @Test void categoryRejectionRequiresReason() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.rejectCategory(new RejectCategoryArgs(5L, " ")));
        verify(repository, never()).reject(any());
    }

    @Test void categoryRejectionCannotHappenTwice() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.REJECTED, null)));
        assertThrows(ResourceConflictException.class,
            () -> service.rejectCategory(new RejectCategoryArgs(5L, "No")));
        verify(repository, never()).reject(any());
    }

    @Test void approvedCategoryUpdateRejectsMissingChanges() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, null, null, null)));
        verify(repository, never()).update(any());
    }

    @Test void categoryUpdateRejectsBlankName() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, " ", null, null)));
    }

    @Test void categoryUpdateRejectsInvalidParentId() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, null, -1L, false)));
    }

    @Test void categoryUpdateCannotAddAndRemoveParentTogether() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, null, 6L, true)));
        verify(repository, never()).update(any());
    }

    @Test void categoryUpdateCannotBeItsOwnParent() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        assertThrows(ResourceConflictException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, null, 5L, false)));
    }

    @Test void categoryUpdateCannotCreateIndirectCycle() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        when(repository.findById(7L)).thenReturn(Optional.of(category(7L, ApprovalStatus.APPROVED, 8L)));
        when(repository.findById(8L)).thenReturn(Optional.of(category(8L, ApprovalStatus.APPROVED, 5L)));
        assertThrows(ResourceConflictException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, null, 7L, false)));
        verify(repository, never()).update(any());
    }

    @Test void categoryUpdateRejectsPendingCategory() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.PENDING, null)));
        assertThrows(ResourceConflictException.class,
            () -> service.updateCategory(new UpdateCategoryArgs(5L, "new", null, null)));
    }

    @Test void cannotDeleteCategoryWithChildren() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        when(repository.existsByParentId(5L)).thenReturn(true);
        assertThrows(ResourceConflictException.class, () -> service.deleteCategory(5L));
        verify(repository, never()).removeById(anyLong());
    }

    @Test void cannotDeleteCategoryUsedByEvents() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        when(eventRepository.existsByCategoryId(5L)).thenReturn(true);
        assertThrows(ResourceConflictException.class, () -> service.deleteCategory(5L));
        verify(repository, never()).removeById(anyLong());
    }

    @Test void unusedCategoryCanBeDeleted() {
        when(repository.findByIdForUpdate(5L)).thenReturn(Optional.of(category(5L, ApprovalStatus.APPROVED, null)));
        service.deleteCategory(5L);
        verify(repository).removeById(5L);
    }
}
