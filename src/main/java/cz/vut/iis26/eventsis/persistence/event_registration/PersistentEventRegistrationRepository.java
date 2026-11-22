package cz.vut.iis26.eventsis.persistence.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.stereotype.Component;

@Component
public class PersistentEventRegistrationRepository implements EventRegistrationRepository {
    private final JpaEventRegistrationRepository jpaRepository;
    private final PersistentEventRegistrationMapper mapper;

    public PersistentEventRegistrationRepository(
            JpaEventRegistrationRepository jpaRepository,
            PersistentEventRegistrationMapper mapper) {
        this.jpaRepository = jpaRepository;
        this.mapper = mapper;
    }

    @Override
    public CreatedEventRegistrationModel save(CreateEventRegistrationRepositoryArgs args) {
        var entity = mapper.toEntity(args, java.time.Instant.now());
        var savedEntity = jpaRepository.save(entity);
        return mapper.toDomainCreated(savedEntity);
    }

    @Override
    public Optional<GetEventRegistrationModel> findById(Long id) {
        return jpaRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public List<GetEventRegistrationModel> findAll() {
        return jpaRepository.findAll().stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<GetEventRegistrationModel> findAllByUserId(UUID userId) {
        return jpaRepository.findByUserId(userId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<GetEventRegistrationModel> findAllByEventId(Long eventId) {
        return jpaRepository.findByEventId(eventId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public GetEventRegistrationModel confirmPayment(Long id) {
        EventRegistrationEntity entity = jpaRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Registration with id: '" + id + "' was not found."
            ));

        if (entity.getPaymentConfirmedAt() == null) {
            entity.confirmPayment(Instant.now());
            entity = jpaRepository.saveAndFlush(entity);
        }

        return mapper.toDomain(entity);
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public long countByEventId(Long eventId) {
        return jpaRepository.countByEventId(eventId);
    }

    @Override
    public boolean existsByUserIdAndEventId(UUID userId, Long eventId) {
        return jpaRepository.existsByUserIdAndEventId(
            userId,
            eventId
        );
    }
}
