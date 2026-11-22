package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.venue.ApprovedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.PatchedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import org.springframework.stereotype.Component;

@Component
public class PersistentVenueMapper {
    VenueModel toDomain(VenueEntity entity) {
        return new VenueModel(
                entity.getId(),
                entity.getName(),
                entity.getAddress(),
                entity.getDescription(),
                entity.getStatus(),
                entity.getRejectionReason(),
                entity.getProposedById(),
                entity.getReviewedById());
    }

    ApprovedVenueModel toDomainApproved(VenueEntity entity) {
        return new ApprovedVenueModel(
                entity.getId(),
                entity.getName(),
                entity.getAddress(),
                entity.getDescription(),
                entity.getStatus(),
                entity.getProposedById(),
                entity.getReviewedById());
    }

    CreatedVenueModel toDomainCreated(VenueEntity entity) {
        return new CreatedVenueModel(
                entity.getId(),
                entity.getName(),
                entity.getAddress(),
                entity.getDescription(),
                entity.getStatus(),
                entity.getProposedById());
    }

    PatchedVenueModel toDomainPatched(VenueEntity entity) {
        return new PatchedVenueModel(
                entity.getId(),
                entity.getName(),
                entity.getAddress(),
                entity.getDescription(),
                entity.getStatus(),
                entity.getRejectionReason(),
                entity.getProposedById(),
                entity.getReviewedById());
    }

    VenueEntity toEntity(VenueModel model) {
        return new VenueEntity(
                model.getName(),
                model.getAddress(),
                model.getDescription(),
                model.getProposedById(),
                model.getStatus(),
                model.getRejectionReason(),
                model.getReviewedById());
    }

    VenueEntity toEntity(CreateVenueRepositoryArgs args) {
        return new VenueEntity(
                args.getName(),
                args.getAddress(),
                args.getDescription(),
                args.getStatus(),
                args.getProposedById());
    }
}
