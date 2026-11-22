
package cz.vut.iis26.eventsis.domain.category;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id",
    "name",
    "status",
    "parentId",
    "proposedById",
    "rejectionReason",
    "reviewedById"
})
public class CategoryModel {

    private final Long id; // PK
    private final String name;
    private final ApprovalStatus status;
    private final Long parentId; // FK
    private final UUID proposedById; // FK
    private final String rejectionReason;
    private final UUID reviewedById; // FK

    public CategoryModel(
        Long id,
        String name,
        ApprovalStatus status,
        Long parentId,
        UUID proposedById
    ) {
        this(id, name, status, parentId, proposedById, null, null);
    }
}
