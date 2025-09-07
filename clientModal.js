// modals/clientModal.js
const clientModal = document.getElementById('client-modal');
const clientModalTitle = document.getElementById('client-modal-title');
const closeClientModalBtn = clientModal.querySelector('.close-button');
const clientForm = document.getElementById('client-form');
const clientIdInput = document.getElementById('client-id');
const clientNameInput = document.getElementById('new-client-name');
const clientSurnameInput = document.getElementById('new-client-surname');
const clientWhatsappInput = document.getElementById('new-client-whatsapp');

let onSubmitCallback;

export const initClientModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    closeClientModalBtn.addEventListener('click', () => clientModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === clientModal) {
            clientModal.classList.remove('show');
        }
    });

    clientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const client = {
            id: clientIdInput.value ? parseInt(clientIdInput.value) : null, // null for new client
            name: clientNameInput.value,
            surname: clientSurnameInput.value,
            whatsapp: clientWhatsappInput.value
        };
        onSubmitCallback(client, !!clientIdInput.value); // Pass true if editing
        clientForm.reset();
    });
};

export const showClientModal = (clientData = null, hideOnly = false) => {
    if (hideOnly) {
        clientModal.classList.remove('show');
        return;
    }

    clientForm.reset();
    if (clientData) {
        clientModalTitle.textContent = 'Editar Cliente';
        clientIdInput.value = clientData.id;
        clientNameInput.value = clientData.name;
        clientSurnameInput.value = clientData.surname;
        clientWhatsappInput.value = clientData.whatsapp || '';
    } else {
        clientModalTitle.textContent = 'Criar Cliente';
        clientIdInput.value = '';
    }
    clientModal.classList.add('show');
};