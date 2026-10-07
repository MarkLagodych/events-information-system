package cz.vut.iis26.eventsis.domain.shared.exceptions;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;
import lombok.Getter;

@Getter
public abstract class DomainException extends RuntimeException {

    private final HttpErrorResponseStatusCode code;
    private final Object details;

    public DomainException(String message, HttpErrorResponseStatusCode code) {
        super(message);
        this.code = code;
        this.details = null;
    }

    public DomainException(String message, HttpErrorResponseStatusCode code, Object details) {
        super(message);
        this.code = code;
        this.details = details;
    }
}
