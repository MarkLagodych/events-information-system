package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;

public class ResourceConflictException extends DomainException {

    public ResourceConflictException(String message) {
        super(
            message,
            HttpErrorResponseStatusCode.CONFLICT
        );
    }
}
