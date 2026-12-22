package co.simplon.planet_pulse.repositories;

import java.util.Optional;
import java.util.List;
import co.simplon.planet_pulse.entities.Indicators;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import co.simplon.planet_pulse.dtos.IndicatorsView;
import co.simplon.planet_pulse.entities.Indicators;

@Repository
public interface IndicatorsRepository extends JpaRepository<Indicators, Integer> {
		// TODO Auto-generated method stub
		Optional<IndicatorsView> findProjectedById(Integer id);
        boolean existsByIdCountryAndYear(Integer idCountry, Integer year);
        List<Indicators> findAllByIdCountryOrderByYearAsc(Integer idCountry);
	}


