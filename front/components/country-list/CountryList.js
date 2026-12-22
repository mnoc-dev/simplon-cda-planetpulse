import AppComponent from "../AppComponent.js";
import "./CountryCard.js";
import { messages } from "../../utils/messages.js";

class CountryList extends AppComponent {
    beforeRender() {
        this.state = {
            countries: [],
            currentPage: 1,
            pageSize: 12
        };
    }

    template() {
        return /* html */`
            <section class="container text-center" aria-labelledby="country-list-title">
                <h1 id="country-list-title" class="mb-3">${messages.titles.country}</h1>
                <p class="text-body-secondary">${messages.brand_name}</p>
                <p data-status role="status" aria-live="polite">Loading countries...</p>
                <button type="button" class="btn btn-outline-primary mb-3" data-retry hidden>Try again</button>
                <div class="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4" data-countries aria-busy="true"></div>
                <nav class="mt-4" aria-label="Country list pagination" data-pagination hidden>
                    <div class="d-flex justify-content-center align-items-center gap-3 flex-wrap">
                        <button type="button" class="btn btn-outline-primary" data-previous disabled>Previous</button>
                        <span data-page-info role="status" aria-live="polite"></span>
                        <button type="button" class="btn btn-outline-primary" data-next disabled>Next</button>
                    </div>
                </nav>
            </section>
        `;
    }

    afterRender() {
        this.querySelector("[data-retry]").addEventListener("click", () => this.loadCountries());
        this.querySelector("[data-previous]").addEventListener("click", () => this.changePage(-1));
        this.querySelector("[data-next]").addEventListener("click", () => this.changePage(1));
        this.loadCountries();
    }

    renderPage() {
        const { countries, currentPage, pageSize } = this.state;
        const start = (currentPage - 1) * pageSize;
        const pageCountries = countries.slice(start, start + pageSize);
        const container = this.querySelector("[data-countries]");

        container.replaceChildren();
        this.attachChildren(container, "country-card", pageCountries);

        const totalPages = Math.ceil(countries.length / pageSize);
        this.querySelector("[data-pagination]").hidden = totalPages <= 1;
        this.querySelector("[data-page-info]").textContent = totalPages
            ? `Page ${currentPage} of ${totalPages}` : "";
        this.querySelector("[data-previous]").disabled = currentPage <= 1;
        this.querySelector("[data-next]").disabled = currentPage >= totalPages;
    }
    changePage(direction) {
        const { countries, currentPage, pageSize } = this.state;
        const totalPages = Math.ceil(countries.length / pageSize);
        const nextPage = currentPage + direction;
        if (nextPage < 1 || nextPage > totalPages) return;

        this.state = { ...this.state, currentPage: nextPage };
        this.renderPage();
    }
    async loadCountries() {
        const container = this.querySelector("[data-countries]");
        const status = this.querySelector("[data-status]");
        const retry = this.querySelector("[data-retry]");
        container.replaceChildren();
        container.setAttribute("aria-busy", "true");
        status.textContent = "Loading countries...";
        retry.hidden = true;
        this.querySelector("[data-pagination]").hidden = true;

        try {
            const response = await fetch("http://localhost:9090/api/countries");
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const countries = await response.json();
            if (!Array.isArray(countries)) {
                throw new Error("Invalid country list response");
            }
            this.state = { ...this.state, countries, currentPage: 1 };
            this.renderPage();
            status.textContent = countries.length ? "" : "No countries available. Import countries first.";
        } catch (error) {
            container.replaceChildren();
            status.textContent = `Unable to load countries: ${error.message}`;
            retry.hidden = false;
            this.querySelector("[data-pagination]").hidden = true;
        } finally {
            container.setAttribute("aria-busy", "false");
        }
    }
}

customElements.define("country-list", CountryList);
