package cz.vut.iis26.eventsis.http.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateCategoryDto {

    @NotBlank
    @Size(max = 255)
    private final String name;

    @Positive
    private final Long parentId; // FK
}
