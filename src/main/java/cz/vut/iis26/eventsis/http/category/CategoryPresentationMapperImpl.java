package cz.vut.iis26.eventsis.http.category;

import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.RejectCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.UpdateCategoryArgs;
import org.springframework.stereotype.Component;

@Component
public class CategoryPresentationMapperImpl
    implements CategoryPresentationMapper {

    @Override
    public CreateCategoryArgs toCreateArgs(CreateCategoryDto dto) {
        return new CreateCategoryArgs(
            dto.getName(),
            dto.getParentId()
        );
    }

    @Override
    public RejectCategoryArgs toRejectArgs(Long id, RejectCategoryDto dto) {
        return new RejectCategoryArgs(
            id,
            dto.getRejectionReason()
        );
    }

    @Override
    public UpdateCategoryArgs toUpdateArgs(
        Long id,
        UpdateCategoryDto dto
    ) {
        return new UpdateCategoryArgs(
            id,
            dto.getName(),
            dto.getParentId(),
            dto.getRemoveParent()
        );
    }
}
