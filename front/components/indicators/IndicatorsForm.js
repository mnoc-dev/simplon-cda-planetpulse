import AppComponent from "../AppComponent.js";
import "../buttons/FormButton.js";

class IndicatorsForm extends AppComponent {
  beforeRender() {
    const params = new URLSearchParams(window.location.search);
    this.state = {
      iso: params.get("iso_code"),
      fields: [
        {
          id: "co2Emission",
          label: "CO2 emissions",
          unit: "tonnes",
          percent: false,
        },
        {
          id: "renewableEnergyShare",
          label: "Renewable energy share",
          unit: "%",
          percent: true,
        },
        { id: "forestArea", label: "Forest area", unit: "%", percent: true },
        {
          id: "pm25Exposure",
          label: "PM2.5 exposure",
          unit: "µg/m<sup>3</sup>",
          percent: false,
        },
      ],

      inputs: {
        yearMaxValue: new Date().getFullYear(),
        indicatorMinValue: 0.01,
        indicatorMaxValuePercent: 100,
      },
    };
  }

 
  // NOUVEAU TEMPLATE (dynamic)
  template() {
    const { inputs, fields } = this.state;

    return /*HTML*/ `
    <div class="container py-4>
    <div class ="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-6">
      <h1>Indicators page</h1>
      <p class="text-body-secondary" data-selected-country></p>

      <div class="alert d-none" data-feedback role="status" aria-live="polite"></div>
      <form id="add-indicator-form" class="needs-validation" novalidate>
       

        <fieldset class="d-flex flex-column gap-3">
          <legend>Indicators</legend>
          <div class="indicator-missing invalid-feedback mb-3">
            At least one indicator must be set
          </div>

           <div class="mb-3 col-5 col-sm-3 d-flex row align-items-center input-group has-validation">
          <label for="inputYear" class="col-form-label">Indicator year</label>
          <div class="col-5 col-sm-3">
            <input type="number" class="form-control" id="inputYear"
              max="${inputs.yearMaxValue}" required>
            <div class="invalid-feedback">Year is required</div>
          </div>
        </div>

          ${fields
            .map(
              (f) => /*HTML*/ `
            <div class="mb-3 col-5 col-sm-3" d-flex row align-items-center has-validation>
              <label for="${f.id}" class="form-label">${f.label} (${f.unit})</label>
              <input type="number" class="form-control" id="${f.id}"
                min="${f.percent ? 0 : inputs.indicatorMinValue}"
                ${f.percent ? `max="${inputs.indicatorMaxValuePercent}" data-percent` : ""}
                step="any">
              <div class="invalid-feedback"></div>
            </div>`,
            )
            .join("")}
        </fieldset>
      </form>
      </div>
      </div>
      </div>
    `;
  }

  validateIndicators() {
    const indicators = this.state.fields.map((f) =>
      document.getElementById(f.id),
    );
  
    const indicatorMissingFeedback = this.querySelector(".indicator-missing");

    // 1. Messages personnalisés, AVANT de calculer la validité
    indicators.forEach((input) => {
      const feedback = input.nextElementSibling;
      input.setCustomValidity("");

      let message = "";
      if (input.validity.rangeOverflow) {
        message = `The value cannot exeed ${input.max}`;
      } else if (input.validity.rangeUnderflow) {
        message = `The value must be greater than or equal to ${input.min}`;
      }

      if (message) {
        input.setCustomValidity(message);
        feedback.textContent = message;
      }
    });

    const hasValue = indicators.some((input) => input.value !== "");
    const allValid = indicators.every((input) => input.checkValidity());

    indicatorMissingFeedback.style.display = hasValue ? "none" : "block";

    return hasValue && allValid;
  }

  validateYear() {
    const input = document.getElementById("inputYear");
    const validityState = input.validity;
    const invalidYearFeeback = document.querySelector(
      "#inputYear + .invalid-feedback",
    );

    if (validityState.badInput) {
      invalidYearFeeback.textContent = "year must be an integer";
    } else if (validityState.valueMissing) {
      invalidYearFeeback.textContent = "Year is required";
    } else if (validityState.rangeOverflow) {
      invalidYearFeeback.textContent =
        "Year must be " + this.state.inputs.yearMaxValue + " or earlier";
    } else {
      input.setCustomValidity("");
    }
    return input.checkValidity();
  }

  afterRender() {
    const { iso } = this.state;
    this.querySelector("[data-selected-country]").textContent = iso
      ? `Country: ${iso}`
      : "Select a country from Country list first.";
    this.#handleIndicators();

    const form = document.getElementById("add-indicator-form");

    form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        event.stopPropagation();

        const yearValid = this.validateYear();
        const indicatorsValid = this.validateIndicators();
        form.classList.add("was-validated");

        if (!yearValid || !indicatorsValid) {
          return;
        }

        this.saveIndicators(form);
        
      },
      false,
    );
    this.attachChild(form, "app-form-button", { action: "Add" });
  }

  async saveIndicators(form) {
    if (this.state.saving) return;
    const feedback = this.querySelector("[data-feedback]");
    const showMessage = (message, success = false) => {
      feedback.className = `alert ${success ? "alert-success" : "alert-danger"}`;
      feedback.textContent = message;
    };
    if (!/^[A-Za-z]{2}$/.test(this.state.iso || "")) {
      showMessage("Select a country from Country list first.");
      return;
    }

    const payload = {
      countryIsoCode: this.state.iso,
      year: Number(this.querySelector("#inputYear").value)
    };
    for (const field of this.state.fields) {
      const value = this.querySelector(`#${field.id}`).value;
      payload[field.id] = value === "" ? null : Number(value);
    }

    const button = form.querySelector('button[type="submit"]');
    this.state = { ...this.state, saving: true };
    button.disabled = true;
    feedback.className = "alert alert-info";
    feedback.textContent = "Saving indicators…";
    try {
      const response = await fetch("http://localhost:9090/indicators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        const details = Object.values(error.errors || {}).join(" ");
        throw new Error(details || error.detail || error.message || `HTTP ${response.status}`);
      }
      form.reset();
      form.classList.remove("was-validated");
      this.querySelector(".indicator-missing").style.display = "none";
      showMessage("Indicators saved successfully.", true);
    } catch (error) {
      showMessage(`Unable to save indicators: ${error.message}`);
    } finally {
      this.state = { ...this.state, saving: false };
      button.disabled = false;
    }
  }


  #handleIndicators() {
    const parent = this.querySelector("#add-indicator-form");
    this.attachChildren(parent, "indicator-item");
  }
}

customElements.define("indicators-form", IndicatorsForm);
