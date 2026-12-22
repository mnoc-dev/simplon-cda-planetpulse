import AppComponent from "../AppComponent.js";

export default class ImportButton extends AppComponent{
    beforeRender(){
    this.state = {
        status: 'idle',
        count: null
    };
}
    template() {
        return `
        <button type="button" class="btn btn-success">
        IMPORT COUNTRIES
        </button>
        `;
    }
    async afterRender(){
    const button = this.querySelector('button');
    if (button) {
        button.addEventListener('click', () => {
            this.handleClick();
        });
    }

    // 1) Applique l'état initial (idle) immédiatement
    this.updateButtonDisplay();

    // 2) Demande le vrai nombre au backend
    try {
        const response = await fetch('http://localhost:8080/api/import-countries/count');
        if (response.ok) {
            const count = await response.json();
            if (count > 0) {
                this.state = { status: 'success', count: count };
            } else {
                this.state = { status: 'idle', count: null };
            }
            this.updateButtonDisplay();
        }
        } catch (e) {
        console.error('Erreur count:', e);
        }
    }

    handleClick(){
        if(this.state.status === 'loading' || this.state.status === 'success'){
            return;
            //disable button when status is loading or success
        }
        this.state = { status: 'loading'};

        this.updateButtonDisplay();

        this.runImport();
    }
    
    updateButtonDisplay(){
        const button = this.querySelector('button');
        const status = this.state.status;
        const count = this.state.count;

        if (status === 'loading') {
            button.disabled = true;
            button.textContent = 'Import in process...';
        }else if (status === 'success') {
            button.disabled = true;
            button.textContent = `${count} Imported.`;
        }else{
            button.disabled = false;
            button.textContent = 'Click here to import countries';
        }
    }
    async runImport(){
        
        try {
            const response = await fetch('http://localhost:8080/api/import-countries', {
                method: 'POST'
            });


           if (!response.ok) {
            let message = `HTTP ${response.status}`;
            try {
                const errorData = await response.json();
                message = errorData.message || message;
            } catch {
                
            }
            throw new Error(message);
            }

            const data = await response.json();
            
            this.onImportSuccess(data.imported);
            
        } catch (error) {
            this.onImportError(error.message);
        }
    }

    onImportSuccess(count){
    this.state = {status : 'success', count: count};
    this.updateButtonDisplay();
    this.dispatchEvent(new CustomEvent('import-success', {
        detail: { count }
    }));
}
    onImportError(message){
        this.state = {status : 'error'};
        this.updateButtonDisplay();
        this.dispatchEvent(new CustomEvent('import-error', {
            detail: { message : message }
        }));
    }
}

customElements.define('import-button', ImportButton);