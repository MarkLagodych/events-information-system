package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;

public class ResourceNotFoundException extends DomainException {

    public ResourceNotFoundException(String message) {
        super(
            message,
            HttpErrorResponseStatusCode.NOT_FOUND
        );
    }
}
