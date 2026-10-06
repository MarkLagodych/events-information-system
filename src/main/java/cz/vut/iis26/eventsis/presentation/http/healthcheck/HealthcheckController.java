package cz.vut.iis26.eventsis.presentation.http.healthcheck;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthcheckController {

    @GetMapping("/healthcheck")
    @ResponseStatus(HttpStatus.OK)
    public String healthCheck() {
        return "Running...";
    }
}
