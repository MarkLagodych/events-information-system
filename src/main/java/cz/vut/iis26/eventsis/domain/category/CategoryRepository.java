package cz.vut.iis26.eventsis.domain.category;

import java.util.Optional;

public interface CategoryRepository {
    Optional<Category> findById(long id);

    Category save(CreateCategoryArgs category);
}
