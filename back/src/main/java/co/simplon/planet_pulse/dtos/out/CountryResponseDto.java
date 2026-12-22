package co.simplon.planet_pulse.dtos.out;

public record CountryResponseDto(
        Long id,
        String isoCode,
        String country,
        String urlFlag
) {}
