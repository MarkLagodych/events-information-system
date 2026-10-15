package cz.vut.iis26.eventsis.http.shared.annotations;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Component
public class EnumSubSetValidator implements ConstraintValidator<EnumSubSet, Enum<?>> {

    private Set<String> allowedValues;

    /**
     * Initializes the validator in preparation for
     * {@link #isValid(Enum, ConstraintValidatorContext)} calls.
     * The constraint annotation for a given constraint declaration
     * is passed.
     * <p>
     * This method is guaranteed to be called before any use of this instance for
     * validation.
     * <p>
     * The default implementation is a no-op.
     *
     * @param constraintAnnotation annotation instance for a given constraint declaration
     */
    @Override
    public void initialize(EnumSubSet constraintAnnotation) {
        ConstraintValidator.super.initialize(constraintAnnotation);
        allowedValues = new HashSet<>(Arrays.asList(constraintAnnotation.anyOf()));
    }

    /**
     * Implements the validation logic.
     * The state of {@code value} must not be altered.
     * <p>
     * This method can be accessed concurrently, thread-safety must be ensured
     * by the implementation.
     *
     * @param value   object to validate
     * @param context context in which the constraint is evaluated
     * @return {@code false} if {@code value} does not pass the constraint
     */
    @Override
    public boolean isValid(Enum<?> value, ConstraintValidatorContext context) {
        return value == null || allowedValues.contains(value.name());
    }
}
