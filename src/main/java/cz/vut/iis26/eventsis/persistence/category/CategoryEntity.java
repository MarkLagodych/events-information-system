package cz.vut.iis26.eventsis.persistence.category;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;

@Entity
@Getter
public class CategoryEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    /// Null if this is a root category
    @Column(nullable = true)
    private Long parentId;

    public CategoryEntity(String name, Long parentId) {
        this.name = name;
        this.parentId = parentId;
    }
}
