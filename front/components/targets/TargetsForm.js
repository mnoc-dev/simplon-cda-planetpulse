import AppComponent from "../AppComponent.js";
import "../buttons/FormButton.js";
import { messages } from "../../utils/messages.js";

export default class TargetsFormComponent extends AppComponent {
    beforeRender() {
        const paramsString = window.location.search;
        const searchParams = new URLSearchParams(paramsString);

        this.state = {
            inputs: {
                yearMinValue: new Date().getFullYear(),
            },
            iso: searchParams.get("iso_code"),
        };
    }

    template() {
        return `
        <p class="text-body-secondary" data-selected-country></p>
        <form id="add-target-form" class="needs-validation" novalidate>
            <div id="response-feedback" class="alert d-none mt-3" role="alert"></div>

            <div class="mb-3 row input-group has-validation">
                <label for="inputYear" class="col-auto col-form-label">
                    ${messages.labels.targetYear}:
                </label>

                <div class="col-5 col-sm-3">
                    <input
                        type="number"
                        class="form-control"
                        id="inputYear"
                        name="targetYear"
                        min="${this.state.inputs.yearMinValue + 1}"
                        required
                    >
                    <div class="invalid-feedback">
                        ${messages.validation.yearRequired}
                    </div>
                </div>
            </div>

            <fieldset class="d-flex flex-column gap-md-4">
                <legend>${messages.titles.targets}</legend>

                <div class="target-missing invalid-feedback mb-3">
                    ${messages.validation.targetRequired}
                </div>

                <div class="mb-3 d-md-flex align-items-center gap-3">
                    <label for="inputCo2" class="form-label col-md-3">
                        <span>${messages.targets.co2Emissions.label}</span>
                        (${messages.targets.co2Emissions.unit}):
                    </label>

                    <div class="row flex-grow-1">
                        <div class="col">
                            <input
                                type="number"
                                class="form-control target-input"
                                id="inputCo2"
                                name="co2Emissions"
                                min="${messages.constraints.targetMinValue}"
                                step="any"
                            >
                            <div class="invalid-feedback">
                                ${messages.validation.invalidValue}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mb-3 d-md-flex align-items-center gap-3">
                    <label for="inputForestArea" class="form-label col-md-3">
                        <span>${messages.targets.forestArea.label}</span>
                        (${messages.targets.forestArea.unit}):
                    </label>

                    <div class="row flex-grow-1">
                        <div class="col">
                            <input
                                type="number"
                                class="form-control target-input"
                                id="inputForestArea"
                                name="forestArea"
                                min="${messages.constraints.targetMinValue}"
                                max="${messages.constraints.percentageMaxValue}"
                                step="any"
                            >
                            <div class="invalid-feedback">
                                ${messages.validation.invalidValue}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mb-3 d-md-flex align-items-center gap-3">
                    <label for="inputRenewableEnergy" class="form-label col-md-3">
                        <span>${messages.targets.renewableEnergyShare.label}</span>
                        (${messages.targets.renewableEnergyShare.unit}):
                    </label>

                    <div class="row flex-grow-1">
                        <div class="col">
                            <input
                                type="number"
                                class="form-control target-input"
                                id="inputRenewableEnergy"
                                name="renewableEnergyShare"
                                min="${messages.constraints.targetMinValue}"
                                max="${messages.constraints.percentageMaxValue}"
                                step="any"
                            >
                            <div class="invalid-feedback">
                                ${messages.validation.invalidValue}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mb-3 d-md-flex align-items-center gap-3">
                    <label for="inputPM2-5" class="form-label col-md-3">
                        <span>${messages.targets.pm25Exposure.label}</span>
                        (${messages.targets.pm25Exposure.unit}):
                    </label>

                    <div class="row flex-grow-1">
                        <div class="col">
                            <input
                                type="number"
                                class="form-control target-input"
                                id="inputPM2-5"
                                name="pm25Exposure"
                                min="${messages.constraints.targetMinValue}"
                                step="any"
                            >
                            <div class="invalid-feedback">
                                ${messages.validation.invalidValue}
                            </div>
                        </div>
                    </div>
                </div>
            </fieldset>
        </form>
        `;
    }

    afterRender() {
        const { iso } = this.state;
        this.querySelector("[data-selected-country]").textContent = iso
            ? `Country: ${iso}`
            : "Select a country from Country list first.";
        const form = document.getElementById("add-target-form");

        form.addEventListener(
            "submit",
            (event) => {
                this.handleSubmit(event, form);
            },
            false,
        );

        this.attachChild(form, "app-form-button", {
            action: messages.buttons.create,
        });

        const styleSheet = new CSSStyleSheet();

        styleSheet.replaceSync(`
            .form-control.is-valid,
            .was-validated .form-control:valid {
                background-image: none;
                border-color: #dee2e6;
            }

            main {
                padding: 1rem;
            }

            /* Small devices (landscape phones, 576px and up) */
            @media (min-width: 576px) {
                main {
                    padding: 5%;
                }
            }

            /* Medium devices (tablets, 768px and up) */
            @media (min-width: 768px) {
                main {
                    padding-left: 10%;
                    padding-right: 10%;
                }
            }

            /* Large devices (desktops, 992px and up) */
            @media (min-width: 992px) {
                main {
                    padding-left: 15%;
                    padding-right: 15%;
                }
            }
        `);

        document.adoptedStyleSheets.push(styleSheet);
    }

    validateYear() {
        const input = document.getElementById("inputYear");
        const validityState = input.validity;

        const invalidYearFeedback = document.querySelector(
            "#inputYear + .invalid-feedback",
        );

        if (validityState.badInput || validityState.stepMismatch) {
            invalidYearFeedback.textContent = messages.validation.yearInteger;
        } else if (validityState.valueMissing) {
            invalidYearFeedback.textContent = messages.validation.yearRequired;
        } else if (validityState.rangeUnderflow) {
            invalidYearFeedback.textContent = messages.validation.yearMinimum(
                this.state.inputs.yearMinValue,
            );
        } else {
            input.setCustomValidity("");
        }
    }

    validateTargetValue(input) {
        const validityState = input.validity;

        const label = input.labels[0].querySelector("span").textContent;

        const invalidTargetFeedback = document.querySelector(
            `#${input.id} + .invalid-feedback`,
        );

        if (validityState.badInput) {
            invalidTargetFeedback.textContent =
                messages.validation.decimalRequired(label);
        } else if (validityState.valueMissing) {
            invalidTargetFeedback.textContent =
                messages.validation.required(label);
        } else if (validityState.rangeUnderflow) {
            invalidTargetFeedback.textContent =
                messages.validation.minimumValue(
                    label,
                    messages.constraints.targetMinValue,
                );
        } else if (validityState.rangeOverflow) {
            invalidTargetFeedback.textContent =
                messages.validation.maximumValue(
                    label,
                    messages.constraints.percentageMaxValue,
                );
        } else {
            input.setCustomValidity("");
        }
    }

    validateTargets() {
        const targets = document.querySelectorAll(".target-input");

        let hasOneTargetSetMin = false;

        for (const target of targets) {
            if (target.value.length > 0 || target.validity.badInput) {
                hasOneTargetSetMin = true;
                this.validateTargetValue(target);
            }
        }

        const targetsMissingFeedback =
            document.querySelector(".target-missing");

        if (!hasOneTargetSetMin) {
            targetsMissingFeedback.classList.add("d-flex");
        } else {
            targetsMissingFeedback.classList.remove("d-flex");
        }

        return hasOneTargetSetMin;
    }

    async createTargets(targetInputs) {
        if (this.state.saving) return;
        const button = this.querySelector('button[type="submit"]');
        this.state = { ...this.state, saving: true };
        button.disabled = true;
        const url = "http://localhost:5051/targets";
        const feedback = document.getElementById("response-feedback");

        feedback.classList.add("d-none");
        feedback.textContent = "";

        try {
            const options = {
                headers: {
                    "Content-Type": "application/json",
                },
                method: "POST",
                body: JSON.stringify(targetInputs),
            };

            const response = await fetch(url, options);

            if (!response.ok) {
                await this.handleResponseError(response);
            }

            this.resetForm();
            this.displaySuccess(feedback);
        } catch (error) {
            this.displayErrors(error, feedback);
        } finally {
            this.state = { ...this.state, saving: false };
            button.disabled = false;
        }
    }

    async handleResponseError(response) {
        const error = new Error();
        error.status = response.status;
        error.messages = [];

        if (response.status >= 500) {
            error.messages.push(messages.errors.unexpected);
        } else {
            const result = await response.json().catch(() => ({}));

            if (result.detail) {
                error.messages.push(result.detail);
            }

            if (result.error) {
                error.messages.push(result.error);
            }

            if (result.errors) {
                for (const key in result.errors) {
                    error.messages.push(result.errors[key]);
                }
            }

            if (error.messages.length === 0) {
                error.messages.push(
                    result.title || messages.errors.requestFailed,
                );
            }
        }

        throw error;
    }

    displayErrors(error, feedback) {
        feedback.classList.remove("d-none", "alert-success");
        feedback.classList.add("alert-danger");

        const list = document.createElement("ul");
        list.classList.add("mb-0");

        const errorMessages = error.messages || [error.message || messages.errors.requestFailed];

        for (const message of errorMessages) {
            const item = document.createElement("li");
            item.textContent = message;
            list.appendChild(item);
        }

        feedback.appendChild(list);
    }

    displaySuccess(feedback) {
        feedback.classList.remove("d-none", "alert-danger");
        feedback.classList.add("alert-success");
        feedback.textContent = messages.success.targetsCreated;
    }

    handleSubmit(event, form) {
        event.preventDefault();
        event.stopPropagation();

        if (!/^[A-Za-z]{2}$/.test(this.state.iso || "")) {
            const feedback = this.querySelector("#response-feedback");
            feedback.textContent = "";
            this.displayErrors({ messages: ["Select a country from Country list first."] }, feedback);
            return;
        }

        // Front-end validation
        if (!this.validateForm(form)) {
            return;
        }

        // Persist targets
        const formData = new FormData(form);

        const numberOrNull = (field) => {
            const value = formData.get(field);
            return value === "" || value === null ? null : Number(value);
        };

        const targetInputs = {
            countryIsoCode: this.state.iso,
            targetYear: numberOrNull("targetYear"),
            co2Emissions: numberOrNull("co2Emissions"),
            forestArea: numberOrNull("forestArea"),
            renewableEnergyShare: numberOrNull("renewableEnergyShare"),
            pm25Exposure: numberOrNull("pm25Exposure"),
        };

        this.createTargets(targetInputs);
    }

    validateForm(form) {
        this.validateYear();

        const hasOneTargetSetMin = this.validateTargets();

        form.classList.add("was-validated");

        return form.checkValidity() && hasOneTargetSetMin;
    }

    resetForm() {
        const form = document.getElementById("add-target-form");

        form.reset();
        form.classList.remove("was-validated");
    }
}

customElements.define("app-add-targets-form", TargetsFormComponent);
