package co.simplon.planet_pulse.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.services.AiService;
import co.simplon.planet_pulse.services.CountryReportDataService;

@RestController
@CrossOrigin(origins = "${restcountries.front}")
@RequestMapping("/api/ai")
public class AiController {
    private final AiService aiService;
    private final CountryReportDataService reportData;

    public AiController(AiService aiService, CountryReportDataService reportData) {
        this.aiService = aiService;
        this.reportData = reportData;
    }

    // Vérifie la connexion au modèle IA.
    @PostMapping("/connection-test")
    public String testConnection() {
        return aiService.testConnection();
    }

    // L’ancienne URL reste acceptée, mais utilise elle aussi les données en base.
    @PostMapping({"/countries/{isoCode}/report", "/countries/{isoCode}/report-preview"})
    public String generateReport(@PathVariable("isoCode") String isoCode) {
        var data = reportData.prepare(isoCode);
        try {
            String report = aiService.generateReport(data.countryName(), data.countryData());
            if (report == null || report.isBlank()) {
                throw new IllegalStateException("The model returned an empty report.");
            }
            return report;
        } catch (RuntimeException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The report could not be generated. Please try again later.");
        }
    }

    // Conserve le statut HTTP et fournit un message lisible au frontend.
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleReportError(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode())
                .body(new ErrorResponse(exception.getReason()));
    }

    public record ErrorResponse(String message) {}
}
