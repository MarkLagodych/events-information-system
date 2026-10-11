package cz.vut.iis26.eventsis.http.user;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public void getUserInfo() {
        // TODO: logged user retrieves own profile
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void createUser() {
        // TODO: admin creates another user
    }

    @PatchMapping("/{userId}/role")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeUserRole(
        @PathVariable Long userId
    ) {
        // TODO: admin changes another user's role
    }
}
