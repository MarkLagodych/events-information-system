package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueArgs;
import cz.vut.iis26.eventsis.domain.venue.mapper.VenueDomainMapperImpl;
import org.junit.jupiter.api.Test;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;

/** This regression currently FAILS with the unmodified 2026-11-22 source. */
class VenueMapperRegressionTest {
    @Test void createVenueKeepsNameAndAddressInCorrectFields() {
        CreateVenueArgs request = new CreateVenueArgs("Main Auditorium", "Main Street 5", null);
        var mapped = new VenueDomainMapperImpl().toCreateRepositoryArgs(OWNER, request);
        assertAll(
                () -> assertEquals("Main Auditorium", mapped.getName()),
                () -> assertEquals("Main Street 5", mapped.getAddress()),
                () -> assertEquals(OWNER, mapped.getProposedById()));
    }
}
