package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;

public class IllegalFieldValueException extends DomainException {

    public IllegalFieldValueException(String message) {
        super(
            message,
            HttpErrorResponseStatusCode.BAD_REQUEST
        );
    }
}
