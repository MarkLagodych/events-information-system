package cz.vut.iis26.eventsis.http.shared.annotations;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = EnumSubSetValidator.class)
public @interface EnumSubSet {

    String message() default "Unsupported enum field type.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    String[] anyOf();
}
