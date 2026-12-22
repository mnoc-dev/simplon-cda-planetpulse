package co.simplon.planet_pulse.dtos;

import java.math.BigDecimal;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record IndicatorsEdit(
		@NotNull(message = "year must be required")
		Integer year,
		
		@NotNull(message = "Country is required")
        Integer idCountry,
        
        @DecimalMin("0.01")
		BigDecimal co2Emission,
		
		@DecimalMin("0") @DecimalMax("100")
		BigDecimal renewableEnergyShare,
		
		@DecimalMin("0") @DecimalMax("100")
		BigDecimal forestArea,
		
		 @DecimalMin("0.01")
		 BigDecimal pm25Exposure) {
			
		
			@AssertTrue(message = "At least one indicator must be set")
			public boolean isAtLeastOneIndicator() {
				return co2Emission != null || renewableEnergyShare != null
						|| forestArea != null || pm25Exposure != null;
			}	
}


