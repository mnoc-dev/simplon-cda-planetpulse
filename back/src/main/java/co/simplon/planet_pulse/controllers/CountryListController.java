package co.simplon.planet_pulse.controllers;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import co.simplon.planet_pulse.dtos.CountryListItem;
import co.simplon.planet_pulse.services.CountryService;

@RestController
@CrossOrigin(origins = "${restcountries.front}")
@RequestMapping("/api/countries")
public class CountryListController {

    private final CountryService countryService;

    public CountryListController(CountryService countryService) {
        this.countryService = countryService;
    }

    @GetMapping
    public List<CountryListItem> getAllCountries() {
        return countryService.getAllCountries();
    }
}
