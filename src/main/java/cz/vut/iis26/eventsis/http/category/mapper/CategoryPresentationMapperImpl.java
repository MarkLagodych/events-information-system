package cz.vut.iis26.eventsis.http.category.mapper;

import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.RejectCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.UpdateCategoryArgs;
import cz.vut.iis26.eventsis.http.category.dto.request.CreateCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.RejectCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.UpdateCategoryRequestDto;
import org.springframework.stereotype.Component;

@Component
public class CategoryPresentationMapperImpl
    implements CategoryPresentationMapper {

    @Override
    public CreateCategoryArgs toCreateArgs(CreateCategoryRequestDto dto) {
        return new CreateCategoryArgs(
            dto.getName(),
            dto.getParentId()
        );
    }

    @Override
    public RejectCategoryArgs toRejectArgs(Long id, RejectCategoryRequestDto dto) {
        return new RejectCategoryArgs(
            id,
            dto.getRejectionReason()
        );
    }

    @Override
    public UpdateCategoryArgs toUpdateArgs(
        Long id,
        UpdateCategoryRequestDto dto
    ) {
        return new UpdateCategoryArgs(
            id,
            dto.getName(),
            dto.getParentId(),
            dto.getRemoveParent()
        );
    }
}
