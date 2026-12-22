package co.simplon.planet_pulse.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.controllers.AiController;
import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.entities.Indicators;
import co.simplon.planet_pulse.entities.Target;
import co.simplon.planet_pulse.repositories.*;

class CountryReportDataServiceTest {
    CountryRepository countries;
    IndicatorsRepository indicators;
    TargetRepository targets;
    CountryReportDataService service;
    Countries france;

    @BeforeEach
    void setUp() {
        countries = mock(CountryRepository.class);
        indicators = mock(IndicatorsRepository.class);
        targets = mock(TargetRepository.class);
        service = new CountryReportDataService(countries, indicators, targets);
        france = new Countries();
        france.setId(42L);
        france.setCountry("France");
        france.setIsoCode("FR");
        when(countries.findByIsoCodeIgnoreCase("FR")).thenReturn(Optional.of(france));
        when(indicators.findAllByIdCountryOrderByYearAsc(42)).thenReturn(List.of());
        when(targets.findAllByCountryOrderByYearAsc(france)).thenReturn(List.of());
    }

    Indicators measurement(int year, String co2) {
        Indicators row = new Indicators();
        row.setYear(year);
        row.setCo2Emission(new BigDecimal(co2));
        return row;
    }

    Target target(int year, double forest) {
        Target row = new Target();
        row.setCountry(france);
        row.setYear(year);
        row.setForestArea(forest);
        return row;
    }

    @Test
    void includesStoredMeasurementsAndTargetsWithTheirYearsAndUnits() {
        when(indicators.findAllByIdCountryOrderByYearAsc(42))
                .thenReturn(List.of(measurement(2024, "12.34"), measurement(2025, "11.25")));
        when(targets.findAllByCountryOrderByYearAsc(france)).thenReturn(List.of(target(2030, 27)));
        var result = service.prepare(" fr ");
        assertEquals("France", result.countryName());
        assertTrue(result.countryData().contains("Country ISO code: FR"));
        assertTrue(result.countryData().contains("Measurement year: 2024"));
        assertTrue(result.countryData().contains("Measurement year: 2025"));
        assertTrue(result.countryData().contains("Target year: 2030"));
        assertTrue(result.countryData().contains("CO2 emissions (tonnes): 12.34"));
        assertTrue(result.countryData().contains("Forest area (%): 27.0"));
        assertFalse(result.countryData().contains("287.09"));
        assertFalse(result.countryData().contains("megatonnes"));
        verify(indicators).findAllByIdCountryOrderByYearAsc(42);
        verify(targets).findAllByCountryOrderByYearAsc(france);
    }

    @Test
    void supportsMeasurementsWithoutTargetsAndPreservesZeroAndMissingValues() {
        when(indicators.findAllByIdCountryOrderByYearAsc(42)).thenReturn(List.of(measurement(2025, "0")));
        String text = service.prepare("FR").countryData();
        assertTrue(text.contains("CO2 emissions (tonnes): 0."));
        assertTrue(text.contains("Forest area (%): not available"));
        assertTrue(text.contains("No environmental targets are recorded"));
    }

    @Test
    void supportsTargetsWithoutClaimingMeasurementsExist() {
        when(targets.findAllByCountryOrderByYearAsc(france)).thenReturn(List.of(target(2035, 40)));
        String text = service.prepare("FR").countryData();
        assertTrue(text.contains("No recorded environmental measurements are available"));
        assertTrue(text.contains("Target year: 2035"));
        assertTrue(text.contains("not an observed measurement"));
    }

    @Test
    void rejectsEmptyDataWithoutCallingTheModel() {
        AiService ai = mock(AiService.class);
        var controller = new AiController(ai, service);
        var error = assertThrows(ResponseStatusException.class, () -> controller.generateReport("FR"));
        assertEquals(422, error.getStatusCode().value());
        verifyNoInteractions(ai);
    }

    @Test
    void rejectsRowsWithNoEnvironmentalValues() {
        Indicators empty = new Indicators();
        empty.setYear(2025);
        when(indicators.findAllByIdCountryOrderByYearAsc(42)).thenReturn(List.of(empty));
        assertEquals(422, assertThrows(ResponseStatusException.class,
                () -> service.prepare("FR")).getStatusCode().value());
    }

    @Test
    void rejectsInvalidCodeBeforeQueryingTheDatabase() {
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> service.prepare("FRA")).getStatusCode().value());
        verify(countries, never()).findByIsoCodeIgnoreCase("FRA");
        verifyNoInteractions(indicators, targets);
    }

    @Test
    void unknownCountryDoesNotReadAnotherCountrysData() {
        when(countries.findByIsoCodeIgnoreCase("ZZ")).thenReturn(Optional.empty());
        assertEquals(404, assertThrows(ResponseStatusException.class,
                () -> service.prepare("ZZ")).getStatusCode().value());
        verifyNoInteractions(indicators, targets);
    }

    @Test
    void controllerPassesDatabaseDataToModelAndReturnsText() {
        when(indicators.findAllByIdCountryOrderByYearAsc(42)).thenReturn(List.of(measurement(2025, "19.50")));
        AiService ai = mock(AiService.class);
        when(ai.generateReport(eq("France"), contains("19.50"))).thenReturn("Summary\nStored data report");
        assertEquals("Summary\nStored data report", new AiController(ai, service).generateReport("FR"));
        verify(ai).generateReport(eq("France"), contains("Measurement year: 2025"));
    }

    @Test
    void emptyModelResponseIsReportedAsUnavailable() {
        when(indicators.findAllByIdCountryOrderByYearAsc(42)).thenReturn(List.of(measurement(2025, "19.50")));
        AiService ai = mock(AiService.class);
        when(ai.generateReport(anyString(), anyString())).thenReturn(" ");
        assertEquals(503, assertThrows(ResponseStatusException.class,
                () -> new AiController(ai, service).generateReport("FR")).getStatusCode().value());
    }
}
