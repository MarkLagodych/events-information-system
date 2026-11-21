package cz.vut.iis26.eventsis.http.shared.errors;

import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;
import cz.vut.iis26.eventsis.domain.shared.exceptions.DomainException;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalErrorDto;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;
import java.util.Map;

@ControllerAdvice
public class CustomResponseEntityExceptionHandler
    extends ResponseEntityExceptionHandler {

    private final ResponseStatusMapper mapper;

    public CustomResponseEntityExceptionHandler(ResponseStatusMapper mapper) {
        this.mapper = mapper;
    }

    @ExceptionHandler(AccessDeniedException.class)
    protected ResponseEntity<Object> handleAccessDeniedException(
        AccessDeniedException ex,
        WebRequest request
    ) {
        GlobalErrorDto error = new GlobalErrorDto(
            HttpStatus.FORBIDDEN.value(),
            new GlobalErrorDto.ErrorInfo(
                HttpErrorResponseStatusCode.FORBIDDEN,
                ex.getMessage(),
                ex.getLocalizedMessage(),
                getPath(request),
                Instant.now()
            )
        );

        return new ResponseEntity<>(error, new HttpHeaders(), HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(DomainException.class)
    protected ResponseEntity<Object> handleLocalException(
        DomainException ex,
        WebRequest request
    ) {
        HttpStatus status = mapper.mapStatus(ex);
        GlobalErrorDto error = new GlobalErrorDto(
            status.value(),
            new GlobalErrorDto.ErrorInfo(
                ex.getCode(),
                ex.getMessage(),
                ex.getDetails(),
                getPath(request),
                Instant.now()
            )
        );

        return new ResponseEntity<>(error, new HttpHeaders(), status);
    }

    @ExceptionHandler(Exception.class)
    protected ResponseEntity<Object> handleAll(
        Exception ex,
        WebRequest request
    ) {
        GlobalErrorDto error = new GlobalErrorDto(
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            new GlobalErrorDto.ErrorInfo(
                HttpErrorResponseStatusCode.INTERNAL_SERVER_ERROR,
                "Internal server error",
                Map.of("localizedMessage", ex.getLocalizedMessage()),
                getPath(request),
                Instant.now()
            )
        );

        return new ResponseEntity<>(error, new HttpHeaders(), error.getStatusCode());
    }

    private String getPath(WebRequest request) {
        if (request instanceof ServletWebRequest servletWebRequest) {
            return servletWebRequest.getRequest().getRequestURI();
        }

        return request.getDescription(false).split("=")[1];
    }
}
