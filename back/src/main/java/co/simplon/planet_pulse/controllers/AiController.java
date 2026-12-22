package co.simplon.planet_pulse.controllers;

import java.math.BigDecimal;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.dtos.IndicatorRecord;
import co.simplon.planet_pulse.services.AiService;
import co.simplon.planet_pulse.repositories.CountryRepository;
@RestController
@CrossOrigin(origins = "${restcountries.front}")
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;
    private final CountryRepository countryRepository;
    public AiController(AiService aiService, CountryRepository countryRepository) {
        this.aiService = aiService;
        this.countryRepository = countryRepository;
    }
    // Vérifie la connexion au modèle IA.
    @PostMapping("/connection-test")
    public String testConnection() {
        return aiService.testConnection();
    }
    // Utilise le pays sélectionné, mais conserve les indicateurs fictifs pour la démonstration.
    @PostMapping("/countries/{isoCode}/report-preview")
    public String previewReport(@PathVariable("isoCode") String isoCode) {
        String code = isoCode.trim().toUpperCase(Locale.ROOT);
        if (!code.matches("[A-Z]{2}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid ISO country code.");
        }
        var country = countryRepository.findByIsoCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Country not found."));
        String countryName = country.getCountry();
        IndicatorRecord indicator = new IndicatorRecord(
                2025,
                null,
                new BigDecimal("287.09"),
                new BigDecimal("17.5"),
                new BigDecimal("42.00")
        );
        if (hasNoEnvironmentalData(indicator)) {
            return "There is not enough environmental data to generate a report.";
        }
        String countryData = """
            Selected country ISO code: %s.
            The country identity comes from the database, but the indicators below are entirely fictional.
            They do not describe the actual environmental situation of this country.
            Clearly label this report as a demonstration using fictional indicators.
            Do not infer country-specific facts from the country name or ISO code.
            Year: %s.
            Forest area (percentage): %s.
            Annual CO2 emissions (megatonnes): %s.
            PM2.5 exposure (µg/m³): %s.
            Renewable energy share (percentage): %s.
            Historical data and sources are not available.
            """.formatted(
                code,
                indicator.year(),
                formatValue(indicator.forestArea()),
                formatValue(indicator.co2Emissions()),
                formatValue(indicator.pm25Exposure()),
                formatValue(indicator.renewableEnergyShare())
        );
        try {
            return aiService.generateReport(countryName, countryData);
        } catch (RuntimeException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "The report could not be generated. Please try again later."
            );
        }
    }
    private String formatValue(BigDecimal value) {
        if (value == null) {
            return "not available";
        }
        return value.toPlainString();
    }
    // Renvoie le statut HTTP et un message JSON en cas de problème.
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleReportError(
            ResponseStatusException exception) {

        return ResponseEntity.status(exception.getStatusCode())
                .body(new ErrorResponse(exception.getReason()));
    }
    public record ErrorResponse(String message) {

    }
    private boolean hasNoEnvironmentalData(IndicatorRecord indicator) {
        return indicator.forestArea() == null
                && indicator.co2Emissions() == null
                && indicator.pm25Exposure() == null
                && indicator.renewableEnergyShare() == null;
    }
}
