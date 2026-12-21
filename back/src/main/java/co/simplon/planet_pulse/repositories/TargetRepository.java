package co.simplon.planet_pulse.repositories;

import co.simplon.planet_pulse.entities.Country;
import co.simplon.planet_pulse.entities.Target;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TargetRepository extends JpaRepository <Target, Long> {

    public boolean existsByCountryAndYear(Country country, Integer year);

}
