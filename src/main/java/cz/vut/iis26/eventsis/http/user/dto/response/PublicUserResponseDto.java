package cz.vut.iis26.eventsis.http.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PublicUserResponseDto {

    private final UUID id;
    private final String login;
    private final String email;
}
