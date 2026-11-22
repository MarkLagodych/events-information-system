package cz.vut.iis26.eventsis.http.category.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateCategoryRequestDto {

    @NotBlank
    @Size(max = 255)
    private final String name;

    @Positive
    private final Long parentId; // FK
}
