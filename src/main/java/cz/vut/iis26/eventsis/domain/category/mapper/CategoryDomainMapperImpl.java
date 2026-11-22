package cz.vut.iis26.eventsis.domain.category.mapper;

import cz.vut.iis26.eventsis.domain.category.*;
import cz.vut.iis26.eventsis.domain.category.args.*;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class CategoryDomainMapperImpl implements CategoryDomainMapper {

    @Override
    public CreateCategoryRepositoryArgs fromCreateArgs(
        UUID proposedById,
        CreateCategoryArgs args
    ) {
        return new CreateCategoryRepositoryArgs(
            args.getName(),
            args.getParentId(),
            proposedById
        );
    }

    @Override
    public PatchCategoryRepositoryArgs toPatchRepositoryArgs(
        Long id,
        ApprovalStatus status,
        UUID reviewedById
    ) {
        return new PatchCategoryRepositoryArgs(id, status, reviewedById);
    }

    @Override
    public RejectCategoryRepositoryArgs toRejectRepositoryArgs(
        ApprovalStatus status,
        UUID reviewedById,
        RejectCategoryArgs args
    ) {
        return new RejectCategoryRepositoryArgs(
            args.getId(),
            status,
            args.getRejectionReason(),
            reviewedById
        );
    }

    @Override
    public UpdateCategoryRepositoryArgs toUpdateRepositoryArgs(
        UpdateCategoryArgs args
    ) {
        return new UpdateCategoryRepositoryArgs(
            args.getId(),
            args.getName(),
            args.getParentId(),
            Boolean.TRUE.equals(args.getRemoveParent())
        );
    }
}
