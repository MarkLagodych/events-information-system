package cz.vut.iis26.eventsis;

import java.util.Set;
import lombok.Getter;

@Getter
public class Category {
    private long id;

    private String name;

    /// Null if this is a root category
    private Long parentId;

    private Set<Long> children;

    /// @param parent Can be null
    public Category(long id, String name, Long parentId, Set<Long> children) {
        this.id = id;
        this.name = name;
        this.parentId = parentId;
        this.children = children;
    }

    public Category(long id, String name, Long parentId) {
        this(id, name, parentId, new java.util.HashSet<>());
    }
}
