package co.simplon.planet_pulse.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import co.simplon.planet_pulse.entities.Countries;
import co.simplon.planet_pulse.entities.Target;

public interface TargetRepository extends JpaRepository <Target, Long> {

    public boolean existsByCountryAndYear(Countries country, Integer year);

}
