package cz.vut.iis26.eventsis.http.shared.annotations;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.ValidationException;

import java.lang.reflect.Field;

public class ExactlyOneFieldPresentValidator
    implements ConstraintValidator<ExactlyOneFieldPresent, Object> {

    private String[] fields;

    /**
     * Initializes the validator in preparation for
     * {@link #isValid(Object, ConstraintValidatorContext)} calls.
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
    public void initialize(ExactlyOneFieldPresent constraintAnnotation) {
        ConstraintValidator.super.initialize(constraintAnnotation);
        this.fields = constraintAnnotation.fields();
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
    public boolean isValid(Object value, ConstraintValidatorContext context) {
        try {
            if (value == null) {
                return false;
            }

            int count = 0;
            for (String fieldName : this.fields) {
                Field field = value.getClass().getDeclaredField(fieldName);
                field.setAccessible(true);

                Object fieldValue = field.get(value);

                if (fieldValue != null) {
                    count++;
                }
            }

            return count == 1;
        } catch (NoSuchFieldException | IllegalAccessException ex) {
            throw new ValidationException(
                "Error while validating @ExactlyOneFieldPresent.",
                ex
            );
        }
    }
}
