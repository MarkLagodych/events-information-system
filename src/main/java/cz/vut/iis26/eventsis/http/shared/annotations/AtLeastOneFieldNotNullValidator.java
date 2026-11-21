package cz.vut.iis26.eventsis.http.shared.annotations;

import cz.vut.iis26.eventsis.domain.shared.exceptions.AtLeastOneFieldNotNullException;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.lang.reflect.Field;

public class AtLeastOneFieldNotNullValidator
    implements ConstraintValidator<AtLeastOneFieldNotNull, Object> {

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
    public void initialize(AtLeastOneFieldNotNull constraintAnnotation) {
        ConstraintValidator.super.initialize(constraintAnnotation);
        fields = constraintAnnotation.fields();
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
        if (value == null) {
            return true;
        }

        try {
            for (String field : fields) {
                Field fieldValue = value.getClass().getDeclaredField(field);
                fieldValue.setAccessible(true);

                if (fieldValue.get(value) != null) {
                    return true;
                }
            }
        } catch (NoSuchFieldException | IllegalAccessException ex) {
            throw new AtLeastOneFieldNotNullException(
                context.getDefaultConstraintMessageTemplate()
            );
        }

        return false;
    }
}
