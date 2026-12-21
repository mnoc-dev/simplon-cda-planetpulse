// Shared UI messages: import this object to reuse text across components.
// Example: import { messages } from "../../utils/messages.js";
// Usage example: <h1 id="country-list-title" class="mb-3">${messages.titles.country}</h1>
export const messages = {
    brand_name: "Planet Pulse",
    titles: {
        country: "Country List",
        targets: "Targets",
    },

    labels: {
        targetYear: "Target year",
    },

    targets: {
        co2Emissions: {
            label: "CO2 emissions",
            unit: "tonnes",
        },
        forestArea: {
            label: "Forest area",
            unit: "%",
        },
        renewableEnergyShare: {
            label: "Renewable energy share",
            unit: "%",
        },
        pm25Exposure: {
            label: "PM2.5 Exposure",
            unit: "µg/m<sup>3</sup>",
        },
    },

    buttons: {
        create: "Create",
    },
    constraints: {
        targetMinValue: 0.01,
        percentageMaxValue: 100.0,
    },

    validation: {
        yearRequired: "Year is required",
        yearInteger: "Year must be an integer",
        yearMinimum: (year) => `Year must be greater than ${year}`,
        targetRequired: "At least one target must be set",
        invalidValue: "Please enter a valid value",
        decimalRequired: (label) => `${label} must be a decimal`,
        required: (label) => `${label} is required`,
        minimumValue: (label, min) =>
            `${label} must be equal to or greater than ${min}`,
        maximumValue: (label, max) =>
            `${label} must be equal to or less than ${max}`,
    },

    success: {
        targetsCreated: "Targets successfully created.",
    },

    errors: {
        unexpected: "An unexpected error occurred. Please try again later.",
        requestFailed: "Request failed.",
    },
};
