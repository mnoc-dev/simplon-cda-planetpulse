package co.simplon.planet_pulse.services;

import java.math.BigDecimal;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import co.simplon.planet_pulse.entities.Indicators;
import co.simplon.planet_pulse.entities.Target;
import co.simplon.planet_pulse.repositories.CountryRepository;
import co.simplon.planet_pulse.repositories.IndicatorsRepository;
import co.simplon.planet_pulse.repositories.TargetRepository;

@Service
public class CountryReportDataService {
    private final CountryRepository countries;
    private final IndicatorsRepository indicators;
    private final TargetRepository targets;

    public CountryReportDataService(CountryRepository countries,
            IndicatorsRepository indicators, TargetRepository targets) {
        this.countries = countries;
        this.indicators = indicators;
        this.targets = targets;
    }

    // Rassemble les données en base, sans appeler le modèle pendant la transaction.
    @Transactional(readOnly = true)
    public ReportData prepare(String isoCode) {
        String code = isoCode == null ? "" : isoCode.trim().toUpperCase(Locale.ROOT);
        if (!code.matches("[A-Z]{2}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid ISO country code.");
        }
        var country = countries.findByIsoCodeIgnoreCase(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Country not found."));
        var measurements = indicators.findAllByIdCountryOrderByYearAsc(Math.toIntExact(country.getId()))
                .stream().filter(this::hasMeasurements).toList();
        var objectives = targets.findAllByCountryOrderByYearAsc(country)
                .stream().filter(this::hasTargets).toList();

        if (measurements.isEmpty() && objectives.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT,
                    "No environmental indicators or targets are recorded for this country. Add data before generating a report.");
        }

        StringBuilder data = new StringBuilder();
        data.append("Country ISO code: ").append(code).append(".\n");
        data.append("Only values stored in the PlanetPulse database are supplied. No demonstration values are used.\n");
        data.append("Database records are not independently verified. Source metadata and collection methods are not supplied.\n");
        data.append("Units follow the entry forms: CO2 in tonnes, forest and renewable energy in percent, PM2.5 in micrograms per cubic metre.\n");
        data.append("A target is a desired value for its target year, not an observed measurement.\n\n");

        data.append("RECORDED INDICATORS (measurement years, oldest first):\n");
        if (measurements.isEmpty()) data.append("No recorded environmental measurements are available.\n");
        for (Indicators row : measurements) {
            data.append("Measurement year: ").append(value(row.getYear())).append(".\n");
            appendValues(data, row.getCo2Emission(), row.getForestArea(),
                    row.getPm25Exposure(), row.getRenewableEnergyShare());
        }

        data.append("\nRECORDED TARGETS (target years, oldest first):\n");
        if (objectives.isEmpty()) data.append("No environmental targets are recorded.\n");
        for (Target row : objectives) {
            data.append("Target year: ").append(value(row.getYear())).append(".\n");
            appendValues(data, row.getCo2Emissions(), row.getForestArea(),
                    row.getPm25Exposure(), row.getRenewableEnergyShare());
        }
        return new ReportData(country.getCountry(), data.toString());
    }

    private void appendValues(StringBuilder text, Number co2, Number forest, Number pm25, Number renewable) {
        text.append("CO2 emissions (tonnes): ").append(value(co2)).append(".\n");
        text.append("Forest area (%): ").append(value(forest)).append(".\n");
        text.append("PM2.5 exposure (micrograms per cubic metre): ").append(value(pm25)).append(".\n");
        text.append("Renewable energy share (%): ").append(value(renewable)).append(".\n\n");
    }

    private boolean hasMeasurements(Indicators row) {
        return row.getCo2Emission() != null || row.getForestArea() != null
                || row.getPm25Exposure() != null || row.getRenewableEnergyShare() != null;
    }

    private boolean hasTargets(Target row) {
        return present(row.getCo2Emissions()) || present(row.getForestArea())
                || present(row.getPm25Exposure()) || present(row.getRenewableEnergyShare());
    }

    private boolean present(Number number) {
        return number != null && Double.isFinite(number.doubleValue());
    }

    // Une absence reste une absence ; la valeur zéro est conservée.
    private String value(Number number) {
        if (!present(number)) return "not available";
        if (number instanceof BigDecimal decimal) return decimal.toPlainString();
        return number.toString();
    }

    public record ReportData(String countryName, String countryData) {}
}
