import "./IndicatorsForm.js";
import AppComponent from "../../components/AppComponent.js";

class IndicatorsPage extends AppComponent {
  template() {
    return /*html*/ `
          
            <indicators-form></indicators-form>
        `;
  }
}

customElements.define("indicators-page", IndicatorsPage);
