package cz.vut.iis26.eventsis.domain.category;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateCategoryArgs {
    private final String name;

    /// Null if this is a root category
    private final Long parentId;
}
