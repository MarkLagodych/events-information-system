package cz.vut.iis26.eventsis.http.shared.dtos;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpSuccessResponseStatusCode;

import java.time.Instant;

public class GlobalCreatedDto extends GlobalSuccessDto {

    public GlobalCreatedDto(
        HttpSuccessResponseStatusCode code,
        String message,
        Object details,
        String path
    ) {
        super(
            201,
            new DataInfo(
                code,
                message,
                details,
                path,
                Instant.now()
            )
        );
    }

    public GlobalCreatedDto(
        String message,
        Object details,
        String path
    ) {
        super(
            201,
            new DataInfo(
                HttpSuccessResponseStatusCode.CREATED,
                message,
                details,
                path,
                Instant.now()
            )
        );
    }

    public GlobalCreatedDto(
        Object details,
        String path
    ) {
        super(
            201,
            new DataInfo(
                HttpSuccessResponseStatusCode.CREATED,
                "Created",
                details,
                path,
                Instant.now()
            )
        );
    }
}
