package co.simplon.planet_pulse.services;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.dtos.IndicatorsEdit;
import co.simplon.planet_pulse.dtos.IndicatorsView;
import co.simplon.planet_pulse.entities.Indicators;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.CountryRepository;
import co.simplon.planet_pulse.repositories.IndicatorsRepository;

@Service
public class IndicatorsService {
    private final IndicatorsRepository indicators;
    private final CountryRepository countries;

    public IndicatorsService(IndicatorsRepository indicators, CountryRepository countries) {
        this.indicators = indicators;
        this.countries = countries;
    }

    public IndicatorsView get(Integer id) {
        return indicators.findProjectedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Indicator"));
    }

    @Transactional
    public IndicatorsView post(IndicatorsEdit inputs) {
        // Le frontend envoie le code ISO ; le serveur retrouve la clé du pays.
        var country = countries.findByIsoCodeIgnoreCase(inputs.countryIsoCode().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Country"));
        int countryId = Math.toIntExact(country.getId());
        if (indicators.existsByIdCountryAndYear(countryId, inputs.year())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Indicators already exist for this country and year.");
        }

        Indicators indicator = new Indicators();
        indicator.setYear(inputs.year());
        indicator.setIdCountry(countryId);
        indicator.setCo2Emission(inputs.co2Emission());
        indicator.setRenewableEnergyShare(inputs.renewableEnergyShare());
        indicator.setForestArea(inputs.forestArea());
        indicator.setPm25Exposure(inputs.pm25Exposure());
        Indicators saved = indicators.save(indicator);
        return new IndicatorsView(saved.getId(), saved.getYear(), saved.getIdCountry(),
                saved.getCo2Emission(), saved.getRenewableEnergyShare(),
                saved.getForestArea(), saved.getPm25Exposure());
    }
}
