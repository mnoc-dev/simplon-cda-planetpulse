package co.simplon.planet_pulse.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.dtos.IndicatorsEdit;
import co.simplon.planet_pulse.dtos.in.TargetEdit;
import co.simplon.planet_pulse.dtos.in.validators.FutureYearValidator;
import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.entities.Indicators;
import co.simplon.planet_pulse.entities.Target;
import co.simplon.planet_pulse.exceptions.DuplicateTargetYear;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.*;

class CountryFormsServiceTest {
    private Countries country() {
        Countries country = new Countries();
        country.setId(42L);
        country.setIsoCode("FR");
        return country;
    }

    @Test
    void indicatorsResolveIsoAndPreserveMissingValues() {
        var countries = mock(CountryRepository.class);
        var indicators = mock(IndicatorsRepository.class);
        when(countries.findByIsoCodeIgnoreCase("fr")).thenReturn(Optional.of(country()));
        when(indicators.save(any(Indicators.class))).thenAnswer(call -> {
            Indicators saved = call.getArgument(0);
            saved.setId(7);
            return saved;
        });
        var result = new IndicatorsService(indicators, countries).post(
                new IndicatorsEdit(2025, "fr", null, new BigDecimal("42"), null, null));
        assertEquals(42, result.idCountry());
        assertEquals(7, result.id());
        assertEquals(new BigDecimal("42"), result.renewableEnergyShare());
        assertNull(result.co2Emission());
    }

    @Test
    void indicatorsRejectUnknownCountryWithoutSaving() {
        var countries = mock(CountryRepository.class);
        var indicators = mock(IndicatorsRepository.class);
        when(countries.findByIsoCodeIgnoreCase("ZZ")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () ->
                new IndicatorsService(indicators, countries).post(
                        new IndicatorsEdit(2025, "ZZ", BigDecimal.ONE, null, null, null)));
        verify(indicators, never()).save(any());
    }

    @Test
    void indicatorsRejectDuplicateYear() {
        var countries = mock(CountryRepository.class);
        var indicators = mock(IndicatorsRepository.class);
        when(countries.findByIsoCodeIgnoreCase("FR")).thenReturn(Optional.of(country()));
        when(indicators.existsByIdCountryAndYear(42, 2025)).thenReturn(true);
        var error = assertThrows(ResponseStatusException.class, () ->
                new IndicatorsService(indicators, countries).post(
                        new IndicatorsEdit(2025, "FR", BigDecimal.ONE, null, null, null)));
        assertEquals(409, error.getStatusCode().value());
        verify(indicators, never()).save(any());
    }

    @Test
    void targetsResolveIsoAndPreserveMissingValues() {
        var countries = mock(CountryRepository.class);
        var targets = mock(TargetRepository.class);
        Countries country = country();
        when(countries.findByIsoCodeIgnoreCase("FR")).thenReturn(Optional.of(country));
        new TargetService(targets, countries).post(new TargetEdit("FR", 2030, null, 25.0, null, null));
        var captured = ArgumentCaptor.forClass(Target.class);
        verify(targets).save(captured.capture());
        assertSame(country, captured.getValue().getCountry());
        assertEquals(2030, captured.getValue().getYear());
        assertNull(captured.getValue().getCo2Emissions());
    }

    @Test
    void targetsRejectUnknownCountry() {
        var countries = mock(CountryRepository.class);
        var targets = mock(TargetRepository.class);
        when(countries.findByIsoCodeIgnoreCase("ZZ")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> new TargetService(targets, countries)
                .post(new TargetEdit("ZZ", 2030, 12.0, null, null, null)));
        verify(targets, never()).save(any());
    }

    @Test
    void targetsRejectDuplicateYear() {
        var countries = mock(CountryRepository.class);
        var targets = mock(TargetRepository.class);
        Countries country = country();
        when(countries.findByIsoCodeIgnoreCase("FR")).thenReturn(Optional.of(country));
        when(targets.existsByCountryAndYear(country, 2030)).thenReturn(true);
        assertThrows(DuplicateTargetYear.class, () -> new TargetService(targets, countries)
                .post(new TargetEdit("FR", 2030, 12.0, null, null, null)));
        verify(targets, never()).save(any());
    }

    @Test
    void missingTargetYearDoesNotCrashValidator() {
        // @NotNull handles the missing value; this validator checks only the date rule.
        assertTrue(new FutureYearValidator().isValid(null, null));
        assertFalse(new FutureYearValidator().isValid(2000, null));
        assertTrue(new FutureYearValidator().isValid(java.time.LocalDate.now().getYear() + 1, null));
    }
}
