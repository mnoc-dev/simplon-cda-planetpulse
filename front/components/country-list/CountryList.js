import AppComponent from "../AppComponent.js";
import "./CountryCard.js";
import { messages } from "../../utils/messages.js";

class CountryList extends AppComponent {
    template() {
        return /* html */`
            <section class="container text-center" aria-labelledby="country-list-title">
                <h1 id="country-list-title" class="mb-3">${messages.titles.country}</h1>
                <p class="text-body-secondary">${messages.brand_name}</p>
                <p data-status role="status" aria-live="polite">Loading countries...</p>
                <button type="button" class="btn btn-outline-primary mb-3" data-retry hidden>Try again</button>
                <div class="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4" data-countries aria-busy="true"></div>
            </section>
        `;
    }

    afterRender() {
        this.querySelector("[data-retry]").addEventListener("click", () => this.loadCountries());
        this.loadCountries();
    }

    async loadCountries() {
        const container = this.querySelector("[data-countries]");
        const status = this.querySelector("[data-status]");
        const retry = this.querySelector("[data-retry]");
        container.replaceChildren();
        container.setAttribute("aria-busy", "true");
        status.textContent = "Loading countries...";
        retry.hidden = true;

        try {
            const response = await fetch("http://localhost:5051/api/countries");
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const countries = await response.json();
            if (!Array.isArray(countries)) {
                throw new Error("Invalid country list response");
            }
            this.attachChildren(container, "country-card", countries);
            status.textContent = countries.length ? "" : "No countries available. Import countries first.";
        } catch (error) {
            container.replaceChildren();
            status.textContent = `Unable to load countries: ${error.message}`;
            retry.hidden = false;
        } finally {
            container.setAttribute("aria-busy", "false");
        }
    }
}

customElements.define("country-list", CountryList);
