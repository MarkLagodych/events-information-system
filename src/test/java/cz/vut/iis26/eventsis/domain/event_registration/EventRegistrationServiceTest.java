package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.*;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.domain.event_registration.mapper.EventRegistrationDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class EventRegistrationServiceTest {
    private EventRegistrationRepository repository;
    private EventRegistrationDomainMapper mapper;
    private CurrentUser user;
    private EventRepository events;
    private EventRegistrationService service;

    @BeforeEach void init() {
        repository = mock(EventRegistrationRepository.class);
        mapper = mock(EventRegistrationDomainMapper.class);
        user = mock(CurrentUser.class);
        events = mock(EventRepository.class);
        when(user.getId()).thenReturn(OWNER);
        service = new EventRegistrationService(repository, mapper, user, events);
    }

    private void eventForRegistration(GetEventModel event) {
        when(events.findByIdForUpdate(1L)).thenReturn(Optional.of(event));
    }

    @Test void missingEventCannotBeRegistered() {
        assertThrows(ResourceNotFoundException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
        verify(repository, never()).save(any());
    }

    @Test void cannotRegisterForPendingEvent() {
        eventForRegistration(upcoming(ApprovalStatus.PENDING));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
    }

    @Test void cannotRegisterForRejectedEvent() {
        eventForRegistration(upcoming(ApprovalStatus.REJECTED));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
    }

    @Test void registrationClosesWhenEventStarts() {
        eventForRegistration(event(ApprovalStatus.APPROVED, PAST, FUTURE, 10, List.of(), false));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
    }

    @Test void freeEventRejectsFeeChoice() {
        eventForRegistration(upcoming(ApprovalStatus.APPROVED));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, 99L)));
        verify(repository, never()).save(any());
    }

    @Test void paidEventRequiresFee() {
        eventForRegistration(event(ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600),
            10, List.of(fee(7L)), true));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
    }

    @Test void paidEventRejectsFeeFromAnotherEvent() {
        eventForRegistration(event(ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600),
            10, List.of(fee(7L)), true));
        assertThrows(IllegalFieldValueException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, 8L)));
        verify(repository, never()).save(any());
    }

    @Test void duplicateRegistrationIsRejected() {
        eventForRegistration(upcoming(ApprovalStatus.APPROVED));
        when(repository.existsByUserIdAndEventId(OWNER, 1L)).thenReturn(true);
        assertThrows(ResourceConflictException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
        verify(repository, never()).save(any());
    }

    @Test void fullEventRejectsRegistrationAtCapacity() {
        eventForRegistration(upcoming(ApprovalStatus.APPROVED));
        when(repository.countByEventId(1L)).thenReturn(10L);
        assertThrows(ResourceConflictException.class,
            () -> service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null)));
        verify(repository, never()).save(any());
    }

    @Test void underCapacityEventAcceptsRegistrationWithRowLock() {
        eventForRegistration(upcoming(ApprovalStatus.APPROVED));
        when(repository.countByEventId(1L)).thenReturn(9L);
        service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null));
        verify(events).findByIdForUpdate(1L);
        verify(mapper).toCreateRepositoryArgs(any(CreateEventRegistrationArgs.class), eq(OWNER));
    }

    @Test void unlimitedEventDoesNotCheckCount() {
        eventForRegistration(event(ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600),
            null, List.of(), false));
        service.saveEventRegistration(new CreateEventRegistrationArgs(1L, null));
        verify(repository, never()).countByEventId(anyLong());
    }

    @Test void userCanListTheirOwnRegistrations() {
        service.getUserOrAllEventRegistrations(true);
        verify(repository).findAllByUserId(OWNER);
    }

    @Test void onlyAdminCanListAllRegistrations() {
        assertThrows(UnauthorizedException.class,
            () -> service.getUserOrAllEventRegistrations(false));
        when(user.hasAnyRole(UserRole.ADMIN)).thenReturn(true);
        service.getUserOrAllEventRegistrations(false);
        verify(repository).findAll();
    }

    @Test void eventOrganizerCanListEventRegistrations() {
        when(events.findById(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        service.getEventRegistrations(1L);
        verify(repository).findAllByEventId(1L);
    }

    @Test void foreignOrganizerCannotListRegistrations() {
        when(events.findById(1L)).thenReturn(Optional.of(eventOtherOrganizer()));
        assertThrows(UnauthorizedException.class, () -> service.getEventRegistrations(1L));
        verify(repository, never()).findAllByEventId(1L);
    }

    private GetEventModel eventOtherOrganizer() {
        return new GetEventModel(1L, "Talk", null, FUTURE, FUTURE.plusSeconds(3600),
            null, false, ApprovalStatus.APPROVED, null, List.of(), OTHER, 3L, 4L, null);
    }

    @Test void registrationOwnerMayReadDetail() {
        var r = registration(OWNER, null, null);
        when(repository.findById(10L)).thenReturn(Optional.of(r));
        assertSame(r, service.getEventRegistrationDetails(10L));
    }

    @Test void foreignUserCannotReadRegistrationDetails() {
        var r = registration(OTHER, null, null);
        when(repository.findById(10L)).thenReturn(Optional.of(r));
        when(events.findById(1L)).thenReturn(Optional.of(eventOtherOrganizer()));
        assertThrows(UnauthorizedException.class, () -> service.getEventRegistrationDetails(10L));
    }

    @Test void adminMayReadForeignRegistration() {
        var r = registration(OTHER, null, null);
        when(repository.findById(10L)).thenReturn(Optional.of(r));
        when(user.hasAnyRole(UserRole.ADMIN)).thenReturn(true);
        assertSame(r, service.getEventRegistrationDetails(10L));
    }

    @Test void cannotConfirmPaymentForFreeEventRegistration() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, null, null)));
        assertThrows(IllegalFieldValueException.class, () -> service.confirmPayment(10L));
        verify(repository, never()).confirmPayment(anyLong());
    }

    @Test void cannotConfirmAnotherUsersPayment() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OTHER, 7L, null)));
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600), 10, List.of(fee(7L)), true)));
        assertThrows(UnauthorizedException.class, () -> service.confirmPayment(10L));
        verify(repository, never()).confirmPayment(anyLong());
    }

    @Test void paymentConfirmationRequiresAdvancePayment() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, 7L, null)));
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600), 10, List.of(fee(7L)), false)));
        assertThrows(IllegalFieldValueException.class, () -> service.confirmPayment(10L));
    }

    @Test void paymentCannotBeConfirmedAfterStart() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, 7L, null)));
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, PAST, FUTURE, 10, List.of(fee(7L)), true)));
        assertThrows(ResourceConflictException.class, () -> service.confirmPayment(10L));
        verify(repository, never()).confirmPayment(anyLong());
    }

    @Test void ownerCanConfirmPaymentBeforeStart() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, 7L, null)));
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, FUTURE, FUTURE.plusSeconds(3600), 10, List.of(fee(7L)), true)));
        service.confirmPayment(10L);
        verify(repository).confirmPayment(10L);
    }

    @Test void foreignUserCannotCancelRegistration() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OTHER, null, null)));
        assertThrows(UnauthorizedException.class, () -> service.cancelEventRegistration(10L));
        verify(repository, never()).deleteById(anyLong());
    }

    @Test void cannotCancelAfterEventStart() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, null, null)));
        when(events.findByIdForUpdate(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, PAST, FUTURE, 10, List.of(), false)));
        assertThrows(ResourceConflictException.class, () -> service.cancelEventRegistration(10L));
        verify(repository, never()).deleteById(anyLong());
    }

    @Test void ownerCanCancelBeforeStart() {
        when(repository.findById(10L)).thenReturn(Optional.of(registration(OWNER, null, null)));
        when(events.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        service.cancelEventRegistration(10L);
        verify(repository).deleteById(10L);
    }
}
