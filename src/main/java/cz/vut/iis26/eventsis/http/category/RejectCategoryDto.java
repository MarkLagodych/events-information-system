package cz.vut.iis26.eventsis.http.category;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectCategoryDto {

    @NotBlank
    private final String rejectionReason;
}
