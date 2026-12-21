package co.simplon.planet_pulse.controllers;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer  {
	
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/api/import-countries")
			.allowedOrigins("${restcountries.front}")
			.allowedMethods("POST")
			.allowCredentials(true);
	}
	 
}
