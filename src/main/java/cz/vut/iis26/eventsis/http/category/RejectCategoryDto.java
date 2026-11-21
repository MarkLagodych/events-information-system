package cz.vut.iis26.eventsis.http.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectCategoryDto {

    @NotBlank
    @Size(max = 255)
    private final String rejectionReason;
}
