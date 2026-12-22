import AppComponent from '../AppComponent.js';

const ISO_COUNTRY_CODE= /^[A-Z]{2}$/; // ISO 3166-1 alpha-2 country code format

export default class CreateNoteForm extends AppComponent{

    beforeRender() {
        const params = new URLSearchParams(window.location.search);
        const countryCode = (params.get('iso_code') || params.get('country') || '').trim().toUpperCase();
        if (countryCode && ISO_COUNTRY_CODE.test(countryCode)) {
            this.state = { countryCode };
        } else {
            this.state = { countryCode: null };
        }   
    }

    template() {
        if (this.state.countryCode === null) {
            return `<p class="text-danger">Invalid country code in URL</p>`;
        }
        return`
            <form id="note-form" novalidate>
            <div id="country-info" class="d-flex align-items-center gap-2 mb-4">
            <span>Loading country...</span>
            </div>
            <div id="note-message" role="status" aria-live="polite"></div> <!-- This div will be used to display messages to the user, such as success or error messages. -->
                <p> Fields marked with <span aria-hidden="true" class="text-danger">*</span> are required</p>
                <div class="mb-3">
                    <label for="note-title" class="form-label">Title<span aria-hidden="true" class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="note-title" name="title"
                    aria-describedby="note-title-help note-title-invalid-feedback" required maxlength="255">
                    <div class="invalid-feedback" id="note-title-invalid-feedback">
                    Please enter a title between 1 and 255 characters.
                    </div>    
                    <div id="note-title-help" class="form-text">Title must be between 1 and 255 characters</div>
                </div>
                <div class="mb-3">
                    <label for="note-date" class="form-label">Date<span aria-hidden="true" class="text-danger">*</span></label>
                    <input type="date" class="form-control" id="note-date" name="date" aria-describedby="note-date-invalid-feedback" required>
                    <div class="invalid-feedback" id="note-date-invalid-feedback">
                    Please choose a date.
                    </div>
                </div>
                <div class="mb-3">
                    <label for="note-content" class="form-label">Content<span aria-hidden="true" class="text-danger">*</span></label>
                    <textarea class="form-control" id="note-content" name="content"
                    aria-describedby="note-content-help note-content-invalid-feedback" rows="5" required maxlength="10000"></textarea>
                    <div class="invalid-feedback" id="note-content-invalid-feedback">
                    Please enter content between 1 and 10,000 characters.
                    </div>
                    <div id="note-content-help" class="form-text">Content must be between 1 and 10,000 characters</div>
                </div>
                <button type="submit" class="btn btn-primary" disabled>Create note</button>
            </form>`
        
    }
    async #loadCountry() {
    const countryInfo = this.querySelector('#country-info');
    const submitButton = this.querySelector('#note-form button[type="submit"]');

    try {
        const response = await fetch(
            `http://localhost:9090/api/countries/${this.state.countryCode}`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const country = await response.json();

        // Store the country data
        this.state.country = country;

        // Display the country flag
        const flag = document.createElement('img');
        flag.src = country.urlFlag;
        flag.alt = `Flag of ${country.country}`;
        flag.width = 40;

        const countryName = document.createElement('span');
        countryName.textContent = country.country;

        countryInfo.replaceChildren(flag, countryName);

        // Enable the submit button
        submitButton.disabled = false;

    } catch (error) {
        console.error('Error loading country:', error);
        countryInfo.textContent = 'Unable to load country information.';
        countryInfo.classList.add('text-danger');
    }
    }
    #todayAsIsoDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are zero-based
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    afterRender() {

        if (this.state.countryCode === null) {
            return; // Don't add event listener if country code is invalid
        }

        this.querySelector('#note-date').value = this.#todayAsIsoDate();

        this.#loadCountry(); // Load country information after rendering the form

        const form = this.querySelector('#note-form');
        form.addEventListener('submit',(event) => {
            this.#handleFormSubmit(event);        
    });
    }

    #handleFormSubmit(event) {
        const form = event.currentTarget;
        const noteMessage = this.querySelector('#note-message');
        noteMessage.textContent = ''; // Clear any previous messages
        event.preventDefault(); // Prevent the default form submission
        if (!this.state.country) {
            return;
        }

        form.classList.add('was-validated');
        if (!form.checkValidity()) {
            
            return; // Stop if the form is invalid
        }  
        const formData = new FormData(form);
        const noteData = {
            title: formData.get('title'),
            dateReport: formData.get('date'),
            content: formData.get('content'),
            idCountry: this.state.country.id
        };
        console.log('Form is valid', noteData);

        fetch('http://localhost:9090/api/notes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(noteData)
        })
        .then(response => {
            console.log('HTTP status:', response.status); // Log the HTTP status code
            console.log(response); // Log the entire response object
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => { // Handle the response data
        console.log('Note created:', data);
        noteMessage.textContent = 'Note created successfully!';
        noteMessage.classList.remove('text-danger');
        noteMessage.classList.add('text-success');
        })
        .catch(error => { // Handle any errors that occurred during the fetch
        console.error('Error creating note:', error);
        noteMessage.textContent = 'Error creating note.';
        noteMessage.classList.remove('text-success');
        noteMessage.classList.add('text-danger');
        });
    }
}
customElements.define('create-note-form', CreateNoteForm);