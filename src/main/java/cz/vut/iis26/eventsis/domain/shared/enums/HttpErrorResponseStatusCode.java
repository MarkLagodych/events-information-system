package cz.vut.iis26.eventsis.domain.shared.enums;

public enum HttpErrorResponseStatusCode implements HttpResponseStatusCode {

    // Client Errors
    BAD_REQUEST, // 400
    UNAUTHORIZED, // 401
    FORBIDDEN, // 403
    NOT_FOUND, // 404
    CONFLICT, // 409

    // Server Errors
    INTERNAL_SERVER_ERROR, // 500
    NOT_IMPLEMENTED // 501
}
