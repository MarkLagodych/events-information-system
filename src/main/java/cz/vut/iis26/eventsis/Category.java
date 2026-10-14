package cz.vut.iis26.eventsis;

import lombok.Getter;

@Getter
public class Category {
    private long id;

    private String name;

    /// Null if this is a root category
    private Long parentId;

    /// @param parent Can be null
    public Category(long id, String name, Long parentId) {
        this.id = id;
        this.name = name;
        this.parentId = parentId;
    }
}
