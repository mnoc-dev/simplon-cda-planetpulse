package co.simplon.planet_pulse.dtos;

import java.math.BigDecimal;

	
	public record IndicatorsView(Integer id,
	        Integer year,
	        Integer idCountry,
	        BigDecimal co2Emission,
	        BigDecimal renewableEnergyShare,
	        BigDecimal forestArea,
	        BigDecimal pm25Exposure) {
		
	}

