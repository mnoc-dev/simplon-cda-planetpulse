import "./AppHeader.js";

// Isolate the shared Bootstrap 5 header from the import page's Bootstrap 6 CSS.
const host = document.querySelector("[data-shared-header]");
const root = host.attachShadow({ mode: "open" });
root.innerHTML = `
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="${new URL("./app-header.css", import.meta.url).href}">
    <app-header></app-header>
`;

// Bootstrap's document-level click handler cannot target inside this shadow root.
const header = root.querySelector("app-header");
const button = header.querySelector(".navbar-toggler");
const navigation = header.querySelector(".navbar-collapse");
button.addEventListener("click", () => {
    const expanded = navigation.classList.toggle("show");
    button.setAttribute("aria-expanded", String(expanded));
});
