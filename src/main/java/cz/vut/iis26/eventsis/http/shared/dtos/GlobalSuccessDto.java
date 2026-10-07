package cz.vut.iis26.eventsis.http.shared.dtos;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import cz.vut.iis26.eventsis.domain.shared.enums.HttpSuccessResponseStatusCode;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@JsonPropertyOrder(value = {
    "status",
    "statusCode",
    "data"
})
public class GlobalSuccessDto {

    private final String status = "success";
    private final int statusCode;
    private final DataInfo data;

    public GlobalSuccessDto(
        int statusCode,
        DataInfo data
    ) {
        this.statusCode = statusCode;
        this.data = data;
    }

    @Getter
    @AllArgsConstructor
    @JsonPropertyOrder(value = {
        "code",
        "message",
        "details",
        "path",
        "timestamp"
    })
    public static class DataInfo {

        private final HttpSuccessResponseStatusCode code;
        private final String message;
        private final Object details;
        private final String path;
        private final Instant timestamp;
    }
}
