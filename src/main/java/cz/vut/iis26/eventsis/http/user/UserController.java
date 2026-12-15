package cz.vut.iis26.eventsis.http.user;

import cz.vut.iis26.eventsis.domain.user.UserModel;
import cz.vut.iis26.eventsis.domain.user.UserService;
import cz.vut.iis26.eventsis.http.shared.HttpUtils;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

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
        UserModel user = service.getPublicProfile(userId);

        return new GlobalOkDto(
            "Public user profile retrieved successfully",
            new PublicUserResponseDto(
                user.getId(),
                user.getLogin(),
                user.getEmail()
            ),
            request.getRequestURI()
        );
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllUsers(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "login") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "login", "email", "role", "active"
        );

        Page<UserModel> users = service.getAll(pageable);

        return new GlobalOkDto(
            "Users retrieved successfully",
            users,
            request.getRequestURI()
        );
    }

    @PatchMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateMe(
        @Valid @RequestBody UpdateUserProfileRequestDto dto,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "User profile updated successfully",
            service.updateMe(
                dto.getEmail(),
                dto.getLogin(),
                dto.getPassword()
            ),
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
