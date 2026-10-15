package cz.vut.iis26.eventsis.http.category;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectCategoryDto {

    private final String rejectionReason;
}
