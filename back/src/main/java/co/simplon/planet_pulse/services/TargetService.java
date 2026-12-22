package co.simplon.planet_pulse.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import co.simplon.planet_pulse.dtos.in.TargetEdit;
import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.entities.Target;
import co.simplon.planet_pulse.exceptions.DuplicateTargetYear;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.CountryRepository;
import co.simplon.planet_pulse.repositories.TargetRepository;

@Service
@Transactional(readOnly = true)
public class TargetService {

    private final TargetRepository targetRepository;
    private final CountryRepository countryRepository;

    public TargetService(TargetRepository targetRepository, CountryRepository countryRepository) {
        this.targetRepository = targetRepository;
        this.countryRepository = countryRepository;
    }

    @Transactional
    public void post(TargetEdit targetInputs){

        Countries country = countryRepository.findByIsoCodeIgnoreCase(targetInputs.countryIsoCode().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Country"));

        if(targetRepository.existsByCountryAndYear(country, targetInputs.targetYear()))
        {
            throw new DuplicateTargetYear("Year "+ targetInputs.targetYear() + " is already associated to a target");
        }

        Target target = new Target();
        target.setCountry(country);
        target.setYear(targetInputs.targetYear());
        target.setCo2Emissions(targetInputs.co2Emissions());
        target.setForestArea(targetInputs.forestArea());
        target.setPm25Exposure(targetInputs.pm25Exposure());
        target.setRenewableEnergyShare(targetInputs.renewableEnergyShare());

        targetRepository.save(target);
    }
}
