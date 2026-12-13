package cz.vut.iis26.eventsis.http.spa;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/spa")
public class SpaController {
    @GetMapping("/**")
    public String serveIndex() {
        // Our SPA frontend uses client-side routing, so the URL must be preserved
        return "forward:/index.html";
    }
}
