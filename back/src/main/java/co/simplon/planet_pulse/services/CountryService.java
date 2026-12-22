package co.simplon.planet_pulse.services;

import org.springframework.stereotype.Service;

import co.simplon.planet_pulse.dtos.out.CountryResponseDto;
import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.CountryRepository;

@Service
public class CountryService {

    private final CountryRepository countryRepository;

    public CountryService(CountryRepository countryRepository) {
        this.countryRepository = countryRepository;
    }

    public CountryResponseDto findByIsoCode(String isoCode) {

        Countries country = countryRepository.findByIsoCode(isoCode)
                .orElseThrow(() -> new ResourceNotFoundException("Country"));

        return new CountryResponseDto(
                country.getId(),
                country.getIsoCode(),
                country.getCountry(),
                country.getUrlFlag()
        );
    }
}
