
package co.simplon.planet_pulse.controllers;

import org.springframework.web.bind.annotation.*;

import co.simplon.planet_pulse.dtos.out.CountryResponseDto;
import co.simplon.planet_pulse.services.CountryService;

@CrossOrigin(origins = "${restcountries.front}")
@RestController
@RequestMapping("/api/countries")
public class CountryController {

    private final CountryService countryService;

    public CountryController(CountryService countryService) {
        this.countryService = countryService;
    }

    @GetMapping("/{isoCode}")
    public CountryResponseDto getCountryByIsoCode(@PathVariable String isoCode) {
        return countryService.findByIsoCode(isoCode.toUpperCase());
    }
}
