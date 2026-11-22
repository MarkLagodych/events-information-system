package cz.vut.iis26.eventsis.domain.category;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.args.GetUserOrAllCategoriesArgs;
import cz.vut.iis26.eventsis.domain.category.args.RejectCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.UpdateCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.mapper.CategoryDomainMapper;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.shared.ApprovalTransitions;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class CategoryService {

    private final CategoryRepository repository;
    private final CategoryDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventRepository eventRepository;

    public CategoryService(
        CategoryRepository repository,
        CategoryDomainMapper mapper,
        CurrentUser currentUser,
        EventRepository eventRepository
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.eventRepository = eventRepository;
    }

    public List<CategoryModel> getAllApproved() {
        return repository.findAllApproved();
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CategoryModel createCategory(CreateCategoryArgs args) {
        if (args.getName() == null) {
            throw new IllegalFieldValueException(
                "Illegal category values."
            );
        }

        if (args.getParentId() != null) {
            CategoryModel parentCategory = repository
                .findById(args.getParentId())
                .orElseThrow(
                    () -> new ResourceNotFoundException(
                        "Parent category with id: '"
                            + args.getParentId()
                            + "' was not found."
                    )
                );

            if (!parentCategory.getStatus().equals(ApprovalStatus.APPROVED)) {
                throw new IllegalFieldValueException(
                    "Parent category must be approved."
                );
            }
        }

        return repository.save(
            mapper.fromCreateArgs(currentUser.getId(), args)
        );
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<CategoryModel> getUserOrAll(GetUserOrAllCategoriesArgs args) {
        if (args.isMine()) {
            if (args.getStatus() == null) {
                return repository.findAllByProposedById(currentUser.getId());
            }

            return repository.findAllByProposedByIdAndStatus(
                currentUser.getId(),
                args.getStatus()
            );
        }

        if (!currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new UnauthorizedException(
                "Only moderators and administrators can view all event requests."
            );
        }

        if (args.getStatus() == null) {
            return repository.findAll();
        }

        return repository.findAllByStatus(args.getStatus());
    }

    @PreAuthorize("isAuthenticated()")
    public CategoryModel getCategory(Long id) {
        if (currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            return repository.
                findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Category with id: '"
                            + id
                            + "' was not found."
                    )
                );
        }

        return repository
            .findByIdAndAuthorId(id, currentUser.getId())
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Category with id: '"
                        + id
                        + "' was not found."
                )
            );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public CategoryModel approveCategory(Long id) {
        CategoryModel category = repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Category with id: '" + id + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            category.getStatus(), "Category", id
        );

        if (category.getParentId() != null) {
            CategoryModel parent = repository.findById(category.getParentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Parent category was not found."
                ));

            if (parent.getStatus() != ApprovalStatus.APPROVED) {
                throw new ResourceConflictException(
                    "Parent category must be approved."
                );
            }
        }

        return repository.patch(
            mapper.toPatchRepositoryArgs(
                id,
                ApprovalStatus.APPROVED,
                currentUser.getId()
            )
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void rejectCategory(RejectCategoryArgs args) {
        ApprovalTransitions.requireRejectionReason(
            args.getRejectionReason()
        );

        CategoryModel category = repository.findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Category with id: '" + args.getId() + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            category.getStatus(), "Category", args.getId()
        );

        repository.reject(
            mapper.toRejectRepositoryArgs(
                ApprovalStatus.REJECTED,
                currentUser.getId(),
                args
            )
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public CategoryModel updateCategory(UpdateCategoryArgs args) {
        CategoryModel category = repository.findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Category with id: '" + args.getId() + "' was not found."
            ));

        if (category.getStatus() != ApprovalStatus.APPROVED) {
            throw new ResourceConflictException(
                "Only approved categories can be edited through this endpoint."
            );
        }

        boolean removeParent = Boolean.TRUE.equals(args.getRemoveParent());

        if (args.getName() == null
            && args.getParentId() == null
            && !removeParent) {
            throw new IllegalFieldValueException(
                "No category changes specified."
            );
        }

        if (args.getName() != null && args.getName().isBlank()) {
            throw new IllegalFieldValueException(
                "Category name cannot be blank."
            );
        }

        if (args.getParentId() != null && args.getParentId() <= 0) {
            throw new IllegalFieldValueException(
                "Parent category ID must be positive."
            );
        }

        if (removeParent && args.getParentId() != null) {
            throw new IllegalFieldValueException(
                "Cannot set parentId and removeParent at the same time."
            );
        }

        if (args.getParentId() != null) {
            Long ancestorId = args.getParentId();
            Set<Long> visited = new HashSet<>();

            while (ancestorId != null) {
                if (ancestorId.equals(args.getId())
                    || !visited.add(ancestorId)) {
                    throw new ResourceConflictException(
                        "Category hierarchy cannot contain a cycle."
                    );
                }

                final Long checkedId = ancestorId;

                CategoryModel ancestor = repository.findById(checkedId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "Parent category with id: '"
                            + checkedId + "' was not found."
                    ));

                if (ancestor.getStatus() != ApprovalStatus.APPROVED) {
                    throw new ResourceConflictException(
                        "Parent category must be approved."
                    );
                }

                ancestorId = ancestor.getParentId();
            }
        }

        return repository.update(
            mapper.toUpdateRepositoryArgs(args)
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void deleteCategory(Long id) {
        repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Category with id: '" + id + "' was not found."
            ));

        if (repository.existsByParentId(id)) {
            throw new ResourceConflictException(
                "Cannot delete a category that has child categories."
            );
        }

        if (eventRepository.existsByCategoryId(id)) {
            throw new ResourceConflictException(
                "Cannot delete a category used by an event."
            );
        }

        repository.removeById(id);
    }
}
