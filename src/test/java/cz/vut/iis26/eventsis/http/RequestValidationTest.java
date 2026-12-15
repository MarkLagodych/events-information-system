package cz.vut.iis26.eventsis.http;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.http.auth.dto.request.*;
import cz.vut.iis26.eventsis.http.category.dto.request.*;
import cz.vut.iis26.eventsis.http.comment.dto.request.*;
import cz.vut.iis26.eventsis.http.event.dto.request.*;
import cz.vut.iis26.eventsis.http.event_registration.dto.request.*;
import cz.vut.iis26.eventsis.http.review.dto.request.*;
import cz.vut.iis26.eventsis.http.user.dto.request.*;
import cz.vut.iis26.eventsis.http.venue.dto.request.*;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static cz.vut.iis26.eventsis.support.Fixtures.FUTURE;
import static org.junit.jupiter.api.Assertions.*;

/** Exercises exactly the Bean Validation rules in the CURRENT API request DTO classes. */
class RequestValidationTest {
    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll static void init() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll static void close() {
        factory.close();
    }

    private void valid(Object dto) {
        assertTrue(validator.validate(dto).isEmpty(),
            () -> "Unexpected validation violations for "
                + dto.getClass().getSimpleName()
                + ": " + validator.validate(dto));
    }

    private void invalid(Object dto) {
        assertFalse(validator.validate(dto).isEmpty(),
            () -> "Expected validation violations for "
                + dto.getClass().getSimpleName());
    }

    @Test void registrationRequiresValidEmail() {
        invalid(new RegisterUserRequestDto(
            "bad-email", "newlogin", "password123"
        ));

        valid(new RegisterUserRequestDto(
            "valid@example.test", "newlogin", "password123"
        ));
    }

    @Test void registrationRequiresNonBlankLogin() {
        invalid(new RegisterUserRequestDto(
            "valid@example.test", " ", "password123"
        ));
    }

    @Test void registrationRequiresPasswordLengthBetweenEightAndSeventyTwo() {
        invalid(new RegisterUserRequestDto(
            "valid@example.test", "login", "1234567"
        ));

        invalid(new RegisterUserRequestDto(
            "valid@example.test", "login", "a".repeat(73)
        ));

        valid(new RegisterUserRequestDto(
            "valid@example.test", "login", "12345678"
        ));

        valid(new RegisterUserRequestDto(
            "valid@example.test", "login", "a".repeat(72)
        ));
    }

    @Test void loginMustContainExactlyOneOfEmailAndLogin() {
        invalid(new LoginUserRequestDto(null, null, "password123"));

        invalid(new LoginUserRequestDto(
            "valid@example.test", "login", "password123"
        ));

        valid(new LoginUserRequestDto(
            "valid@example.test", null, "password123"
        ));

        valid(new LoginUserRequestDto(null, "login", "password123"));
    }

    @Test void loginRejectsWhitespaceIdentityAndPassword() {
        invalid(new LoginUserRequestDto("  ", null, "password123"));
        invalid(new LoginUserRequestDto(null, "  ", "password123"));
        invalid(new LoginUserRequestDto(null, "login", " "));
    }

    @Test void createEventRequiresTitleDatesAndReferences() {
        invalid(new CreateEventRequestDto(
            null, null, FUTURE, FUTURE.plusSeconds(3600),
            null, false, null, 3L, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, null, FUTURE,
            null, false, null, 3L, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, null,
            null, false, null, 3L, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            null, false, null, null, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            null, false, null, 3L, null
        ));
    }

    @Test void eventCapacityMayBeNullButIfGivenMustBePositive() {
        valid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            null, false, null, 3L, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            0, false, null, 3L, 4L
        ));

        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            -1, false, null, 3L, 4L
        ));
    }

    @Test void eventFeeMustBeNonNegativeAndHaveTwoDecimalPlaces() {
        invalid(new CreateEventFeeRequestDto(
            "General", new BigDecimal("-0.01")
        ));

        invalid(new CreateEventFeeRequestDto(
            "General", new BigDecimal("1.234")
        ));

        invalid(new CreateEventFeeRequestDto(" ", BigDecimal.ZERO));

        valid(new CreateEventFeeRequestDto("Free", BigDecimal.ZERO));

        valid(new CreateEventFeeRequestDto(
            "Regular", new BigDecimal("9.99")
        ));
    }

    @Test void nestedEventFeeMustBeValidated() {
        invalid(new CreateEventRequestDto(
            "Event", null, FUTURE, FUTURE.plusSeconds(3600),
            null, true,
            List.of(new CreateEventFeeRequestDto(
                "Regular", new BigDecimal("-5.00")
            )),
            3L, 4L
        ));
    }

    @Test void eventPatchRequiresAtLeastOneField() {
        invalid(eventPatch(null, null, null, null, null));
        valid(eventPatch("New title", null, null, null, null));
    }

    private PatchEventRequestDto eventPatch(
        String title,
        Integer capacity,
        Boolean remove,
        ApprovalStatus status,
        String reason
    ) {
        return new PatchEventRequestDto(
            title, null, null, null, capacity, remove,
            null, status, reason, null, null, null
        );
    }

    @Test void eventPatchRejectsBlankTitleAndInvalidCapacity() {
        invalid(eventPatch("  ", null, null, null, null));
        invalid(eventPatch(null, -5, null, null, null));
    }

    @Test void eventPatchForbidsStatusOrRejectionReason() {
        invalid(eventPatch(
            null, null, null, ApprovalStatus.APPROVED, null
        ));

        invalid(eventPatch(null, null, null, null, "Because"));
    }

    @Test void eventPatchRemoveCapacityOnlyAcceptsTrueOrNull() {
        invalid(eventPatch(null, null, false, null, null));
        valid(eventPatch(null, null, true, null, null));
    }

    @Test void categoryCreationRequiresNameAndPositiveParent() {
        invalid(new CreateCategoryRequestDto("", null));
        invalid(new CreateCategoryRequestDto("New", 0L));
        valid(new CreateCategoryRequestDto("Education", null));
        valid(new CreateCategoryRequestDto("Seminar", 2L));
    }

    @Test void categoryUpdateCannotBeEmpty() {
        invalid(new UpdateCategoryRequestDto(null, null, null));
        invalid(new UpdateCategoryRequestDto(" ", null, null));
        valid(new UpdateCategoryRequestDto("New", null, null));
        valid(new UpdateCategoryRequestDto(null, null, true));
    }

    @Test void venueCreationRequiresNameAndAddressButNotDescription() {
        invalid(new CreateVenueRequestDto(null, "Address", null));
        invalid(new CreateVenueRequestDto("Hall", " ", null));
        valid(new CreateVenueRequestDto("Hall", "Street 1", null));
    }

    @Test void venuePatchRequiresOneFieldAndForbidsStatusUpdate() {
        invalid(new PatchVenueRequestDto(
            null, null, null, null, null
        ));

        invalid(new PatchVenueRequestDto(
            "", null, null, null, null
        ));

        invalid(new PatchVenueRequestDto(
            null, null, null, ApprovalStatus.APPROVED, null
        ));

        invalid(new PatchVenueRequestDto(
            null, null, null, null, "reason"
        ));

        valid(new PatchVenueRequestDto(
            null, "New address", null, null, null
        ));
    }

    @Test void rejectionReasonCannotBeBlankForAnyResource() {
        invalid(new RejectCategoryRequestDto(" "));
        invalid(new RejectVenueRequestDto(" "));
        invalid(new RejectEventRequestDto(" "));

        valid(new RejectCategoryRequestDto("Wrong category"));
        valid(new RejectVenueRequestDto("Wrong venue"));
        valid(new RejectEventRequestDto("Wrong event"));
    }

    @Test void commentsMustNotBeBlank() {
        invalid(new CreateCommentRequestDto(""));
        invalid(new PatchCommentRequestDto("  "));
        valid(new CreateCommentRequestDto("Useful talk"));
    }

    @Test void reviewRatingMustBeBetweenOneAndFive() {
        invalid(new CreateReviewRequestDto(null));
        invalid(new CreateReviewRequestDto(0));
        invalid(new CreateReviewRequestDto(6));
        invalid(new PatchReviewRequestDto(0));
        invalid(new PatchReviewRequestDto(6));

        valid(new CreateReviewRequestDto(1));
        valid(new CreateReviewRequestDto(5));
    }

    @Test void registrationFeeIdMustBePositiveButOptional() {
        invalid(new CreateEventRegistrationRequestDto(-1L));
        valid(new CreateEventRegistrationRequestDto(null));
        valid(new CreateEventRegistrationRequestDto(2L));
    }

    @Test void adminUserCreationRequiresRoleAndValidCredentials() {
        invalid(new CreateUserRequestDto(
            "bad", "login", "password123", UserRole.USER
        ));

        invalid(new CreateUserRequestDto(
            "valid@example.test", "login", "short", UserRole.USER
        ));

        invalid(new CreateUserRequestDto(
            "valid@example.test", "login", "password123", null
        ));

        valid(new CreateUserRequestDto(
            "valid@example.test", "login", "password123",
            UserRole.MODERATOR
        ));
    }

    @Test void profileUpdateMustNotBeEmpty() {
        invalid(new UpdateUserProfileRequestDto(null, null, null));
        invalid(new UpdateUserProfileRequestDto(" ", null, null));

        valid(new UpdateUserProfileRequestDto(
            "updated@example.test", null, null
        ));

        valid(new UpdateUserProfileRequestDto(
            null, "updated", null
        ));

        valid(new UpdateUserProfileRequestDto(
            null, null, "newPassword123"
        ));
    }

    @Test void profileUpdatePasswordIsOptional() {
        valid(new UpdateUserProfileRequestDto(
            "updated@example.test", null, null
        ));

        valid(new UpdateUserProfileRequestDto(
            null, "updated", null
        ));

        valid(new UpdateUserProfileRequestDto(
            "updated@example.test", "updated", null
        ));
    }

    @Test void profileUpdateRejectsEmptyOrBlankPassword() {
        invalid(new UpdateUserProfileRequestDto(null, null, ""));
        invalid(new UpdateUserProfileRequestDto(null, null, " "));
        invalid(new UpdateUserProfileRequestDto(null, null, "        "));
        invalid(new UpdateUserProfileRequestDto(null, null, "\t\n        "));
    }

    @Test void profileUpdatePasswordLengthMustBeBetweenEightAndSeventyTwo() {
        invalid(new UpdateUserProfileRequestDto(
            null, null, "1234567"
        ));

        invalid(new UpdateUserProfileRequestDto(
            null, null, "a".repeat(73)
        ));

        valid(new UpdateUserProfileRequestDto(
            null, null, "12345678"
        ));

        valid(new UpdateUserProfileRequestDto(
            null, null, "a".repeat(72)
        ));
    }

    @Test void profileUpdateAcceptsAllFieldsTogether() {
        valid(new UpdateUserProfileRequestDto(
            "updated@example.test",
            "updated",
            "newPassword123"
        ));
    }

    @Test void profileUpdateRejectsInvalidPasswordEvenWithValidOtherFields() {
        invalid(new UpdateUserProfileRequestDto(
            "updated@example.test", "updated", "short"
        ));

        invalid(new UpdateUserProfileRequestDto(
            "updated@example.test", "updated", ""
        ));

        invalid(new UpdateUserProfileRequestDto(
            "updated@example.test", "updated", "a".repeat(73)
        ));
    }

    @Test void profileUpdateRejectsInvalidEmailEvenWithValidPassword() {
        invalid(new UpdateUserProfileRequestDto(
            "invalid-email", null, "newPassword123"
        ));
    }

    @Test void profileUpdateRejectsBlankLoginEvenWithValidPassword() {
        invalid(new UpdateUserProfileRequestDto(
            null, " ", "newPassword123"
        ));
    }

    @Test void roleChangeAndActiveFlagCannotBeNull() {
        invalid(new ChangeUserRoleRequestDto(null));
        invalid(new PatchUserActiveRequestDto(null));

        valid(new ChangeUserRoleRequestDto(UserRole.MODERATOR));
        valid(new PatchUserActiveRequestDto(false));
    }
}
