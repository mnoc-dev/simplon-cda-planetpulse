package co.simplon.planet_pulse.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import co.simplon.planet_pulse.dtos.CountryListItem;
import co.simplon.planet_pulse.entities.Countries;

public interface CountryListRepository extends JpaRepository<Countries, Long> {

    // Keep countries with missing region data in the list too.
    @Query("select new co.simplon.planet_pulse.dtos.CountryListItem(c.country, c.isoCode, c.urlFlag, r.region) "
            + "from Countries c left join c.subregion s left join s.regions r order by c.country")
    List<CountryListItem> findAllForList();
}
