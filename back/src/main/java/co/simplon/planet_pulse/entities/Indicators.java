package co.simplon.planet_pulse.entities;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "t_indicators")

public class Indicators {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	public Integer getId() {
		return id;
	}

	@Column(name = "indicator_year", nullable = false)
	private Integer year;

	@Column(name = "forest_area_indicator")
	private BigDecimal forestArea;

	@Column(name = "co2_emission")
	private BigDecimal co2Emission;

	@Column(name = "PM2_5_exposure")
	private BigDecimal pm25Exposure;

	@Column(name = "renewable_energy_share")
	private BigDecimal renewableEnergyShare;
	
	@Column(name="id_country")
	private Integer idCountry;
	
public Indicators() {
	
}

public Integer getYear() {
	return year;
}

public void setYear(Integer year) {
	this.year = year;
}

public BigDecimal getForestArea() {
	return forestArea;
}

public void setForestArea(BigDecimal forestArea) {
	this.forestArea = forestArea;
}

public BigDecimal getCo2Emission() {
	return co2Emission;
}

public void setCo2Emission(BigDecimal co2Emission) {
	this.co2Emission = co2Emission;
}

public BigDecimal getPm25Exposure() {
	return pm25Exposure;
}

public void setPm25Exposure(BigDecimal pm25Exposure) {
	this.pm25Exposure = pm25Exposure;
}

public BigDecimal getRenewableEnergyShare() {
	return renewableEnergyShare;
}

public void setRenewableEnergyShare(BigDecimal renewableEnergyShare) {
	this.renewableEnergyShare = renewableEnergyShare;
}

public Integer getIdCountry() {
	return idCountry;
}

public void setIdCountry(Integer idCountry) {
	this.idCountry = idCountry;
}

public void setId(Integer id) {
	this.id = id;
}




}
