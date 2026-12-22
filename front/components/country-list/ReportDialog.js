export function createReportDialog({ name, code, flag }) {
    const dialog = document.createElement("dialog");

    dialog.className = "country-report-dialog";
    dialog.setAttribute("aria-label", "AI report");

    dialog.innerHTML =
        `
        <form method="dialog">
            <button type="submit" aria-label="Close report">×</button>
        </form>

        <div class="report-heading">
            <h2>AI report</h2>
            <div class="report-country">
                <div>
                    <strong data-country-name></strong>
                    <span class="country-code badge" data-country-code></span>
                </div>
                <img data-country-flag hidden>
            </div>
        </div>

        <p data-status role="status">Generating report…</p>
        <div data-content hidden></div>
    `;

    dialog.querySelector("[data-country-name]").textContent = name;
    dialog.querySelector("[data-country-code]").textContent = code;

    const image = dialog.querySelector("[data-country-flag]");

    if (flag) {
        image.alt = `Flag of ${name}`;
        image.addEventListener("error", () => {
            image.hidden = true;
        }, { once: true });

        image.src = flag;
        image.hidden = false;
    }

    dialog.addEventListener("close", () => {
        dialog.remove();
    });

    document.body.append(dialog);
    dialog.showModal();

    return {
        status: dialog.querySelector("[data-status]"),
        content: dialog.querySelector("[data-content]")
    };
}