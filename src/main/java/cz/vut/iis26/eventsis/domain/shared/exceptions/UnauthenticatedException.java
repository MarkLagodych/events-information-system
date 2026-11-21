package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;

public class UnauthenticatedException extends DomainException {

    public UnauthenticatedException(String message) {
        super(
            message,
            HttpErrorResponseStatusCode.UNAUTHORIZED
        );
    }
}
