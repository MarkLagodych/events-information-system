package cz.vut.iis26.eventsis.http.shared.errors;

import cz.vut.iis26.eventsis.domain.shared.exceptions.DomainException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class ResponseStatusMapper {

    public HttpStatus mapStatus(DomainException ex) {
        return switch (ex.getCode()) {
            // Client Errors
            case BAD_REQUEST -> HttpStatus.BAD_REQUEST; // 400
            case UNAUTHORIZED -> HttpStatus.UNAUTHORIZED; // 401
            case FORBIDDEN -> HttpStatus.FORBIDDEN; // 403
            case NOT_FOUND -> HttpStatus.NOT_FOUND; // 404
            case CONFLICT -> HttpStatus.CONFLICT; // 409

            // Server Errors
            case INTERNAL_SERVER_ERROR -> HttpStatus.INTERNAL_SERVER_ERROR; // 500
            case NOT_IMPLEMENTED -> HttpStatus.NOT_IMPLEMENTED; // 501
        };
    }
}
