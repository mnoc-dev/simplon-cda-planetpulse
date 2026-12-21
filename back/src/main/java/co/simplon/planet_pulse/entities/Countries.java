package co.simplon.planet_pulse.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "t_countries")
public class Countries {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	public String getUrlFlag() {
		return urlFlag;
	}

	public void setUrlFlag(String urlFlag) {
		this.urlFlag = urlFlag;
	}

	@Column(name = "iso_code")
	private String isoCode;
	
	@Column(name = "country_name")
	private String country;
	
	@Column(name = "url_flag")
	private String urlFlag;
	
	@Column(name = "area_km")
	private Double areaKm;
	
	@Column(name = "population")
	private Long population;
	
	@ManyToOne
	@JoinColumn(name = "id_subregion")
	private Subregions subregion;
	
	public Countries() {}
	
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getIsoCode() {
		return isoCode;
	}

	public void setIsoCode(String isoCode) {
		this.isoCode = isoCode;
	}

	public String getCountry() {
		return country;
	}

	public void setCountry(String country) {
		this.country = country;
	}
	
	public String getUrlFlag() {
		return urlFlag;
	}

	public void setUrlFlag(String urlFlag) {
		this.urlFlag = urlFlag;

	public Long getPopulation() {
		return population;
	}

	public void setPopulation(Long population) {
		this.population = population;
	}

	public Double getAreaKm() {
		return areaKm;
	}
	
	public void setAreaKm(Double areaKm) {
		this.areaKm = areaKm;
		
		
	}
	public Long getPopulation() {
		return population;
	}

	public void setPopulation(Long population) {
		this.population = population;
	}


	public void setAreaKm(Double areaKm) {
		this.areaKm = areaKm;
	}

	public Subregions getSubregion() {
	    return subregion;
	}

	public void setSubregion(Subregions subregion) {
	    this.subregion = subregion;
	}

	
}
