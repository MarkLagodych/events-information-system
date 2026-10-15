package cz.vut.iis26.eventsis.http.category;

import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import cz.vut.iis26.eventsis.domain.category.RejectCategoryArgs;

public interface CategoryPresentationMapper {

    CreateCategoryArgs toCreateArgs(CreateCategoryDto dto);

    RejectCategoryArgs toRejectArgs(Long id, RejectCategoryDto dto);
}
