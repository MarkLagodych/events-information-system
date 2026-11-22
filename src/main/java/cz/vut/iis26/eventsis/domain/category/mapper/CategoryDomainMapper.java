package cz.vut.iis26.eventsis.domain.category.mapper;

import cz.vut.iis26.eventsis.domain.category.*;
import cz.vut.iis26.eventsis.domain.category.args.*;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.UUID;

public interface CategoryDomainMapper {

    CreateCategoryRepositoryArgs fromCreateArgs(
        UUID proposedById, CreateCategoryArgs args);

    PatchCategoryRepositoryArgs toPatchRepositoryArgs(
        Long id, ApprovalStatus status, UUID reviewedById);

    RejectCategoryRepositoryArgs toRejectRepositoryArgs(
        ApprovalStatus status, UUID reviewedById, RejectCategoryArgs args);

    UpdateCategoryRepositoryArgs toUpdateRepositoryArgs(
        UpdateCategoryArgs args);
}
