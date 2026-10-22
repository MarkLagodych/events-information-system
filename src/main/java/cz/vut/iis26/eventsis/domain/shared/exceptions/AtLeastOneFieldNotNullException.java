package cz.vut.iis26.eventsis.domain.shared.exceptions;

public class AtLeastOneFieldNotNullException extends IllegalFieldValueException {

    public AtLeastOneFieldNotNullException(String message) {
        super(message);
    }
}
