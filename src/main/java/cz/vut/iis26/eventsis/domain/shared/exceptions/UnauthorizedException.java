package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;

public class UnauthorizedException extends DomainException {

    public UnauthorizedException(String message) {
        super(
            message,
            HttpErrorResponseStatusCode.UNAUTHORIZED
        );
    }
}
