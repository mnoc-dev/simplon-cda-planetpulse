package co.simplon.planet_pulse.services;

import java.util.List;

import org.springframework.stereotype.Service;

import co.simplon.planet_pulse.dtos.CountryListItem;
import co.simplon.planet_pulse.dtos.out.CountryResponseDto;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.CountryListRepository;
import co.simplon.planet_pulse.repositories.CountryRepository;

@Service
public class CountryService {
    private final CountryListRepository countryListRepository;
    private final CountryRepository countryRepository;

    public CountryService(CountryListRepository countryListRepository, CountryRepository countryRepository) {
        this.countryListRepository = countryListRepository;
        this.countryRepository = countryRepository;
    }

    public List<CountryListItem> getAllCountries() {
        return countryListRepository.findAllForList();
    }

    public CountryResponseDto findByIsoCode(String isoCode) {
        var country = countryRepository.findByIsoCodeIgnoreCase(isoCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Country"));
        return new CountryResponseDto(country.getId(), country.getIsoCode(),
                country.getCountry(), country.getUrlFlag());
    }
}
