package cz.vut.iis26.eventsis.domain.category.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UpdateCategoryArgs {

    private final Long id;
    private final String name;
    private final Long parentId;
    private final Boolean removeParent;
}
