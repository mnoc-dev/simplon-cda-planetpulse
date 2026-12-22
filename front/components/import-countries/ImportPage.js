import AppComponent from "../../components/AppComponent.js";
import ImportButton from "../../components/import-countries/ImportButton.js"; 
import ImportMessage from "../../components/import-countries/ImportMessage.js";

export default class ImportPage extends AppComponent{
    template(){
        return `<h1>IMPORT COUNTRIES</h1>
     
        <import-button></import-button>
        <import-message></import-message>
        `;
    }
    async afterRender(){
        const button = this.querySelector('import-button');
        const message = this.querySelector('import-message');
        
        try {
        const response = await fetch('http://localhost:9090/api/import-countries/count');
            if (response.ok) {
                const count = await response.json();
                if (count > 0) {
                    message.show(`${count} imported countries`, 'success');
                }
            }
            } catch (e) {
                console.error('Erreur count:', e);
            }
    
        button.addEventListener('import-success',(e) => {
            const count = e.detail.count;
            message.show(`${count} imported countries.`, 'success');
        });
        
        button.addEventListener('import-error', (e) => {
            const error = e.detail.message;
            message.show(`Erreur : ${error}`, 'error');
        });    
    }
}
customElements.define('import-page', ImportPage);