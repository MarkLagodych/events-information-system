package cz.vut.iis26.eventsis.domain.comment;

import org.springframework.stereotype.Service;

@Service
public class CommentService {

    private final CommentRepository repository;
    private final CommentDomainMapper mapper;

    public CommentService(
        CommentRepository repository,
        CommentDomainMapper mapper
    ) {
        this.repository = repository;
        this.mapper = mapper;
    }

    // TODO
}
