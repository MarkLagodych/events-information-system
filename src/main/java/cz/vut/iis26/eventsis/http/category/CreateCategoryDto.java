package cz.vut.iis26.eventsis.http.category;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateCategoryDto {

    @NotEmpty
    private final String name;

    private final Long parentId; // FK
}
