package cz.vut.iis26.eventsis.http.category.mapper;

import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.RejectCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.UpdateCategoryArgs;
import cz.vut.iis26.eventsis.http.category.dto.request.CreateCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.RejectCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.UpdateCategoryRequestDto;

public interface CategoryPresentationMapper {

    CreateCategoryArgs toCreateArgs(CreateCategoryRequestDto dto);

    RejectCategoryArgs toRejectArgs(Long id, RejectCategoryRequestDto dto);

    UpdateCategoryArgs toUpdateArgs(
        Long id,
        UpdateCategoryRequestDto dto
    );
}
