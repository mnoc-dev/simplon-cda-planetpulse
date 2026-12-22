package co.simplon.planet_pulse.dtos.in;

import co.simplon.planet_pulse.dtos.in.validators.constraints.FutureYear;
import co.simplon.planet_pulse.dtos.in.validators.constraints.MinOneIndicator;
import jakarta.validation.constraints.*;

@MinOneIndicator
public record TargetEdit (

    @NotBlank(message = "Country ISO code is required")
    @Pattern(regexp = "[A-Za-z]{2}", message = "Country ISO code must contain two letters")
    String countryIsoCode,

    @NotNull(message = "Target year is required")
    @FutureYear
    Integer targetYear,

    @DecimalMin(value = "0.01", message = "Co2 emissions must be superior to {value}")
    @Digits(integer = 10, fraction = 2, message = "Co2 emissions must have at most {integer} digits in the integer part and {fraction} digits in the decimal part")
    Double co2Emissions,

    @DecimalMin(value = "0.01", message =  "Forest area must be superior to {value}")
    @DecimalMax(value = "100.00", message = "Forest area must not exceed 100")
    @Digits(integer = 3, fraction = 2, message = "Forest Area must have at most {integer} digits in the integer part and {fraction} digits in the decimal part")
    Double forestArea,

    @DecimalMin(value = "0.01", message = "PM2.5 exposure must be superior to {value}")
    @Digits(integer = 3, fraction = 2, message = "PM2.5 exposure must have at most {integer} digits in the integer part and {fraction} digits in the decimal part")
    Double pm25Exposure,

    @DecimalMin(value = "0.01", message = "Renewable energy share must be superior to {value}")
    @DecimalMax(value = "100.00", message = "Renewable energy share must not exceed 100")
    @Digits(integer = 3, fraction = 2, message = "Renewable energy share must have at most {integer} digits in the integer part and {fraction} digits in the decimal part")
    Double renewableEnergyShare

){

}
