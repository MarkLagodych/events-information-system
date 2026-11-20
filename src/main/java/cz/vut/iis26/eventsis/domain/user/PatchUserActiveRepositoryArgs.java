package cz.vut.iis26.eventsis.domain.user;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchUserActiveRepositoryArgs {

    private final UUID id;
    private final boolean active;
}
