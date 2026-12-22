import AppComponent from "../AppComponent.js";

const countryListUrl = new URL("../../pages/country-list.html", import.meta.url).href;
const imagesUrl = new URL("../../assets/images/", import.meta.url);

class AppHeader extends AppComponent {
    template() {
        return /* html */`
        <header>
            <nav class="navbar navbar-expand-lg px-3 px-md-4 py-3" aria-label="Main navigation">
                <div class="container-fluid">
                    <a class="navbar-brand d-flex align-items-center gap-2" href="${countryListUrl}" aria-label="PlanetPulse - Home">
                        <img class="logo-icon" src="${new URL("planet.png", imagesUrl).href}" alt="logo PlanetPulse">
                        <img class="logo-name" src="${new URL("planetpulse.png", imagesUrl).href}" alt="PlanetPulse">
                    </a>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
                        data-bs-target="#app-header-navigation" aria-controls="app-header-navigation"
                        aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="app-header-navigation">
                        <ul class="navbar-nav ms-auto gap-lg-3">
                            <li class="nav-item"><a class="nav-link" href="${countryListUrl}">Country list</a></li>
                            <li class="nav-item"><a class="nav-link" href="#indicators">Indicators</a></li>
                            <li class="nav-item"><a class="nav-link" href="#targets">Targets</a></li>
                            <li class="nav-item"><a class="nav-link" href="#notes">Notes</a></li>
                            <li class="nav-item"><a class="nav-link" href="#report">Report</a></li>
                        </ul>
                    </div>
                </div> 
            </nav> 
        </header>
        `;
    }
}

customElements.define('app-header', AppHeader);
