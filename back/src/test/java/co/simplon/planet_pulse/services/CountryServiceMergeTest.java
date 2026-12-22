package co.simplon.planet_pulse.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import co.simplon.planet_pulse.dtos.CountryListItem;
import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.CountryListRepository;
import co.simplon.planet_pulse.repositories.CountryRepository;

class CountryServiceMergeTest {
    @Test
    void preservesCountryList() {
        var list = mock(CountryListRepository.class);
        var countries = mock(CountryRepository.class);
        var rows = List.of(new CountryListItem("Albania", "AL", "flag.svg", "Europe"));
        when(list.findAllForList()).thenReturn(rows);
        assertEquals(rows, new CountryService(list, countries).getAllCountries());
    }

    @Test
    void preservesLookupByIsoForNotes() {
        var list = mock(CountryListRepository.class);
        var countries = mock(CountryRepository.class);
        var country = new Countries();
        country.setId(7L);
        country.setCountry("Albania");
        country.setIsoCode("AL");
        country.setUrlFlag("flag.svg");
        when(countries.findByIsoCodeIgnoreCase("al")).thenReturn(Optional.of(country));
        var result = new CountryService(list, countries).findByIsoCode(" al ");
        assertEquals(7L, result.id());
        assertEquals("AL", result.isoCode());
        assertEquals("Albania", result.country());
        assertEquals("flag.svg", result.urlFlag());
    }

    @Test
    void unknownCountryHasExplicitError() {
        var list = mock(CountryListRepository.class);
        var countries = mock(CountryRepository.class);
        when(countries.findByIsoCodeIgnoreCase("ZZ")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> new CountryService(list, countries).findByIsoCode("ZZ"));
    }
}
