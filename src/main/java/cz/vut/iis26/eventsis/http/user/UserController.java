package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.user.UserModel;
import cz.vut.iis26.eventsis.domain.user.UserService;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import cz.vut.iis26.eventsis.http.user.dto.request.ChangeUserRoleRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.CreateUserRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.PatchUserActiveRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.request.UpdateUserProfileRequestDto;
import cz.vut.iis26.eventsis.http.user.dto.response.PublicUserResponseDto;
import cz.vut.iis26.eventsis.http.user.mapper.UserPresentationMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService service;
    private final UserPresentationMapper mapper;

    public UserController(
        UserService service,
        UserPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserInfo(
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "User profile data retrieved successfully",
            service.getMe(),
            request.getRequestURI()
        );
    }

    @GetMapping("/{userId}/public")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getPublicUserProfile(
        @PathVariable UUID userId,
        HttpServletRequest request
    ) {
        // TODO: retrieve email as well
        UserModel user = service.getPublicProfile(userId);

        return new GlobalOkDto(
            "Public user profile retrieved successfully",
            new PublicUserResponseDto(
                user.getId(),
                user.getLogin()
            ),
            request.getRequestURI()
        );
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllUsers(
        HttpServletRequest request
    ) {
        // TODO: pagination
        List<UserModel> users = service.getAll();

        return new GlobalOkDto(
            "Users retrieved successfully",
            users,
            request.getRequestURI()
        );
    }

    @PatchMapping("/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateUserProfile(
        @PathVariable UUID userId,
        @Valid @RequestBody UpdateUserProfileRequestDto dto,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "User profile updated successfully",
            service.updateProfile(
                mapper.fromUpdateProfileDto(userId, dto)
            ),
            request.getRequestURI()
        );
    }

    @PatchMapping("/{userId}/active")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeUserActive(
        @PathVariable UUID userId,
        @Valid @RequestBody PatchUserActiveRequestDto dto
    ) {
        service.setActive(userId, dto.getActive());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createUser(
        @Valid @RequestBody CreateUserRequestDto dto,
        HttpServletRequest request
    ) {
        UserModel user = service.create(mapper.fromCreateDto(dto));

        return new GlobalCreatedDto(
            "User created successfully",
            user,
            request.getRequestURI()
        );
    }

    @PatchMapping("/{userId}/role")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeUserRole(
        @Valid @RequestBody ChangeUserRoleRequestDto dto,
        @PathVariable UUID userId
    ) {
        service.updateRole(mapper.fromChangeRoleDto(userId, dto));
    }
}
