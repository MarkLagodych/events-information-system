package cz.vut.iis26.eventsis.http.shared.dtos;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpSuccessResponseStatusCode;

import java.time.Instant;

public class GlobalOkDto extends GlobalSuccessDto {

    public GlobalOkDto(
        HttpSuccessResponseStatusCode code,
        String message,
        Object details,
        String path
    ) {
        super(
            200,
            new DataInfo(
                code,
                message,
                details,
                path,
                Instant.now()
            )
        );
    }

    public GlobalOkDto(
        String message,
        Object details,
        String path
    ) {
        super(
            200,
            new DataInfo(
                HttpSuccessResponseStatusCode.OK,
                message,
                details,
                path,
                Instant.now()
            )
        );
    }

    public GlobalOkDto(
        Object details,
        String path
    ) {
        super(
            200,
            new DataInfo(
                HttpSuccessResponseStatusCode.OK,
                "Ok",
                details,
                path,
                Instant.now()
            )
        );
    }
}
