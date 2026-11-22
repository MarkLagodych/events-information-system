package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRegistrationRepository {

    CreatedEventRegistrationModel save(
        CreateEventRegistrationRepositoryArgs args);

    Optional<GetEventRegistrationModel> findById(Long id);

    List<GetEventRegistrationModel> findAll();

    List<GetEventRegistrationModel> findAllByUserId(UUID userId);

    List<GetEventRegistrationModel> findAllByEventId(Long eventId);

    GetEventRegistrationModel confirmPayment(Long id);

    void deleteById(Long id);

    long countByEventId(Long eventId);

    boolean existsByUserIdAndEventId(UUID userId, Long eventId);
}
