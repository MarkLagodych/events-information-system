package cz.vut.iis26.eventsis.persistence.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.PendingPaymentModel;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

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
    public Page<GetEventRegistrationModel> findAll(Pageable pageable) {
        return jpaRepository
            .findAll(pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<GetEventRegistrationModel> findAllByUserId(UUID userId, Pageable pageable) {
        return jpaRepository.findByUserId(userId, pageable).map(mapper::toDomain);
    }

    @Override
    public Page<GetEventRegistrationModel> findAllByEventId(Long eventId, Pageable pageable) {
        return jpaRepository
            .findByEventId(eventId, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<PendingPaymentModel> findPendingPayments(
        UUID organizerId, boolean canModerate, Instant now, Pageable pageable
    ) {
        return jpaRepository.findPendingPayments(organizerId, canModerate, now, pageable);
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
