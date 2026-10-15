package cz.vut.iis26.eventsis.domain.category;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectCategoryArgs {

    private final Long id; // PK
    private final String rejectionReason;
}
