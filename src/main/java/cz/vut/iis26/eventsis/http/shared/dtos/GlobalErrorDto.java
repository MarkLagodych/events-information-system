package cz.vut.iis26.eventsis.http.shared.dtos;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import cz.vut.iis26.eventsis.domain.shared.enums.HttpErrorResponseStatusCode;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "status",
    "statusCode",
    "error"
})
public class GlobalErrorDto {

    private final String status = "error";
    private final int statusCode;
    private final ErrorInfo error;

    @Getter
    @AllArgsConstructor
    @JsonPropertyOrder(value = {
        "code",
        "message",
        "details",
        "path",
        "timestamp"
    })
    public static class ErrorInfo {

        private final HttpErrorResponseStatusCode code;
        private final String message;
        private final Object details;
        private final String path;
        private final Instant timestamp;
    }
}
