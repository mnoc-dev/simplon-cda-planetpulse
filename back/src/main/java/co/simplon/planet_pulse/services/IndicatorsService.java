package co.simplon.planet_pulse.services;

import org.springframework.stereotype.Service;

import co.simplon.planet_pulse.dtos.IndicatorsEdit;
import co.simplon.planet_pulse.dtos.IndicatorsView;
import co.simplon.planet_pulse.entities.Indicators;
import co.simplon.planet_pulse.exceptions.ResourceNotFoundException;
import co.simplon.planet_pulse.repositories.IndicatorsRepository;


@Service
public class IndicatorsService {
	
	private final IndicatorsRepository indicators;
	
	public IndicatorsService(IndicatorsRepository indicators) {
		this.indicators= indicators;
	}
	
	public IndicatorsView get(Integer id) {
		return indicators.findProjectedById(id).orElseThrow();
	}
	
public IndicatorsView post(IndicatorsEdit inputs) {
	Indicators indicator = new Indicators();
    indicator.setYear(inputs.year());
    indicator.setIdCountry(inputs.idCountry());
    indicator.setCo2Emission(inputs.co2Emission());
    indicator.setRenewableEnergyShare(inputs.renewableEnergyShare());
    indicator.setForestArea(inputs.forestArea());
    indicator.setPm25Exposure(inputs.pm25Exposure());
    
    Indicators saved = indicators.save(indicator);
    return get(saved.getId());
}
	

	

}
