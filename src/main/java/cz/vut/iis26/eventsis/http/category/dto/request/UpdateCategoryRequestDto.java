package cz.vut.iis26.eventsis.http.category.dto.request;

import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@AtLeastOneFieldNotNull(fields = {"name", "parentId", "removeParent"})
public class UpdateCategoryRequestDto {

    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Category name cannot be blank."
    )
    @Size(max = 255)
    private final String name;

    @Positive
    private final Long parentId;

    private final Boolean removeParent;
}
