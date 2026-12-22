package co.simplon.planet_pulse.dtos;

import java.math.BigDecimal;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record IndicatorsEdit(
		@NotNull(message = "year must be required")
		Integer year,
		
		@NotBlank(message = "Country ISO code is required")
        @Pattern(regexp = "[A-Za-z]{2}", message = "Country ISO code must contain two letters")
        String countryIsoCode,
        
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


