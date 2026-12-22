import AppComponent from "../AppComponent.js";
import { createReportDialog } from "./ReportDialog.js";

class CountryCard extends AppComponent {
    template() {
        return /* html */`
        <article class="card h-100 country-card">
            <img class="card-img-top country-flag" data-flag loading="lazy" decoding="async">
            <div class="card-body text-center">
                <h3 class="card-title h5">
                    <span data-name></span>
                </h3>
                <dl class="mb-0">
                    <dt>ISO code</dt>
                    <dd><span class="badge country-code" data-code></span></dd>
                    <dt>Region</dt>
                    <dd class="mb-0" data-region></dd>
                </dl>
                <div class="country-actions">
                    <a class="country-action" data-page="indicators">Indicators</a>
                    <a class="country-action" data-page="targets">Targets</a>
                    <a class="country-action" data-page="notes">Notes</a>
                                        <dd><button
                            type="button"
                            class="country-action"
                            data-report
                            title="Generate AI Report"
                            aria-label="Generate AI Report"
                        >
                        <span aria-hidden="true">✨</span>
                        </button></dd>
                </div>
            </div>        
        </article>

    `;
    }
    afterRender() {
        const { name, code, region, flag } = this.props;
        this.querySelector("[data-name]").textContent = name || "Unknown country";

        const formPages = {
            indicators: "../../pages/indicators/indicators.html",
            targets: "../../pages/add-targets.html",
            notes: "../../pages/notes.html"
        };
        for (const link of this.querySelectorAll("[data-page]")) {
            const page = formPages[link.dataset.page];
            if (!page) {
                link.href = `./${link.dataset.page}.html?country=${encodeURIComponent(code)}`;
                continue;
            }
            const url = new URL(page, import.meta.url);
            url.searchParams.set("iso_code", code);
            link.href = url.href;
        }

        this.querySelector("[data-code]").textContent = code || "—";
        this.querySelector("[data-region]").textContent = region || "Not available";

        const flagImage = this.querySelector("[data-flag]");
        flagImage.alt = `Flag of ${name || "unknown country"}`;
        flagImage.hidden = !flag;
        if (flag) {
            flagImage.addEventListener("error", () => {
                flagImage.hidden = true;
            }, { once: true });
            flagImage.src = flag;
        }

        const reportButton = this.querySelector("[data-report]");

        reportButton.addEventListener("click", () => {
            this.generateReport();
        });
    }

    async generateReport() {
        const button = this.querySelector("[data-report]");
        const { status, content } = createReportDialog(this.props);

        button.disabled = true;

        try {
            const response = await fetch(
                `http://localhost:5051/api/ai/countries/${encodeURIComponent(this.props.code)}/report`,
                { method: "POST" }
            );

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || `HTTP ${response.status}`);
            }

            const report = await response.text();

            content.textContent = report;
            content.hidden = false;
            status.textContent = "";
        } catch (error) {
            status.textContent = `Unable to generate report: ${error.message}`;
        } finally {
            button.disabled = false;
        }
    }
}

customElements.define("country-card", CountryCard);
