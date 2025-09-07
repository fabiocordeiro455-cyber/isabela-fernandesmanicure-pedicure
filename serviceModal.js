const serviceModal = document.getElementById('service-modal');
const serviceModalTitle = document.getElementById('service-modal-title');
const closeServiceModalBtn = serviceModal.querySelector('.close-button');
const serviceForm = document.getElementById('service-form');
const serviceIdInput = document.getElementById('service-id');
const serviceNameInput = document.getElementById('service-name');
const servicePriceInput = document.getElementById('service-price');
const serviceDurationInput = document.getElementById('service-duration');

let onSubmitCallback;

export const initServiceModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    closeServiceModalBtn.addEventListener('click', () => serviceModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === serviceModal) {
            serviceModal.classList.remove('show');
        }
    });

    serviceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const service = {
            id: serviceIdInput.value ? parseInt(serviceIdInput.value) : null,
            name: serviceNameInput.value,
            price: parseFloat(servicePriceInput.value),
            duration: parseInt(serviceDurationInput.value)
        };
        onSubmitCallback(service, !!serviceIdInput.value);
        serviceForm.reset();
    });
};

export const showServiceModal = (serviceData = null, hideOnly = false) => {
    if (hideOnly) {
        serviceModal.classList.remove('show');
        return;
    }

    serviceForm.reset();
    if (serviceData) {
        serviceModalTitle.textContent = 'Editar Serviço';
        serviceIdInput.value = serviceData.id;
        serviceNameInput.value = serviceData.name;
        servicePriceInput.value = serviceData.price;
        serviceDurationInput.value = serviceData.duration;
    } else {
        serviceModalTitle.textContent = 'Criar Serviço';
        serviceIdInput.value = '';
    }
    serviceModal.classList.add('show');
};

