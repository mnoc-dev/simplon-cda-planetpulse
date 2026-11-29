import AppComponent from "../AppComponent.js";
import "../buttons/FormButton.js";

class IndicatorsForm extends AppComponent {
  beforeRender() {
    this.state = {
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

  /* ANCIEN TEMPLATE (not dynamic)
  template() {
    return `
    <h1>Indicators page</h1>

    <form id="add-indicator-form" class="needs-validation" novalidate was-validated>
    <div class="mb-3 row input-group has-validation">
        <label for="inputYear" class="col-auto col-form-label">Indicator year</label>
    <div class="col-5 col-sm-3">
      <input type="number" class="form-control" id="inputYear" max=${this.state.inputs.yearMaxValue} required>
      <div class="invalid-feedback">
       Year is required
      </div>
    </div>
  </div>

   <fieldset class="d-flex flex-column gap-md-4">
                <legend>Indicators</legend>
               <div class="indicator-missing invalid-feedback mb-3">
  At least one indicator must be set
</div>
  <div class="mb-3 md-flex align-items-center gap-3">
  <label for ="inputCo2" class="form-label" col-md-3><span>${this.state.indicators.co2Emissions}:</span> Co2 emission/tonnes</label>
  <input type="number" class="form-control" id="co2Emission" min=${this.state.inputs.indicatorMinValue} step="0.01">
  </div>

          <div class="mb-3 md-flex align-items-center gap-3">
    <label for"renewableEnergyShare" class="form-label" col-md-3>Renewable Energy Share/percent</label>
    <input type="number" class="form-control" id="renewableEnergyShare" min="0" max=${this.state.inputs.indicatorMaxValuePercent} step="any" data-percent>
  </div>

          <div class="mb-3 md-flex align-items-center gap-3">
    <label for"forestArea" class="form-label" col-md-3>Forest area/percent</label>
    <input type="number" class="form-control" id="forestArea" min="0" max=${this.state.inputs.indicatorMaxValuePercent} step="any" data-percent>
  </div>

      <div class="mb-3 md-flex align-items-center gap-3">
    <label for"pm25Exposure" class="">PM25 exposure/µg/m<sup>3</sup></label>
    <input type="number" class="form-control" id="pm25Exposure" min=${this.state.inputs.indicatorMinValue} step="0.01">
  </div>

</fieldset>
</form>
         `;
  }
  */

  // NOUVEAU TEMPLATE (dynamic)
  template() {
    const { inputs, fields } = this.state;

    return /*HTML*/ `
    <div class="container py-4>
    <div class ="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-6">
      <h1>Indicators page</h1>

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
    /* const indicators = [
      document.getElementById("co2Emission"),
      document.getElementById("renewableEnergyShare"),
      document.getElementById("forestArea"),
      document.getElementById("pm25Exposure"),
    ];
    */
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

    // 2. Calculs qui en dépendent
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

        // form is valid, can submit data here
        console.log("form submitted successfuly");
      },
      false,
    );
    this.attachChild(form, "app-form-button", { action: "Add" });
  }

  #handleIndicators() {
    const parent = this.querySelector("#add-indicator-form");
    this.attachChildren(parent, "indicator-item");
  }
}

customElements.define("indicators-form", IndicatorsForm);
