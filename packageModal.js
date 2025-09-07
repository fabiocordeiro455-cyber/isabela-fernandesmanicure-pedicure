// modals/packageModal.js
import { getServices } from '../store.js';

const packageModal = document.getElementById('package-modal');
const packageModalTitle = document.getElementById('package-modal-title');
const closePackageModalBtn = packageModal.querySelector('.close-button');
const packageForm = document.getElementById('package-form');
const packageIdInput = document.getElementById('package-id');
const packageNameInput = document.getElementById('package-name');
const packageServicesList = document.getElementById('package-services-list');
const packagePriceInput = document.getElementById('package-price');

let onSubmitCallback;

const populatePackageServices = (selectedIds = []) => {
    const services = getServices();
    packageServicesList.innerHTML = services.map(s => `
        <label>
            <input type="checkbox" value="${s.id}" ${selectedIds.includes(s.id) ? 'checked' : ''}>
            ${s.name}
        </label>
    `).join('');
};

export const initPackageModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    closePackageModalBtn.addEventListener('click', () => packageModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === packageModal) {
            packageModal.classList.remove('show');
        }
    });

    packageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedServices = Array.from(packageServicesList.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => parseInt(cb.value));

        let totalDuration = 0;
        getServices().forEach(service => {
            if (selectedServices.includes(service.id)) {
                totalDuration += service.duration;
            }
        });

        const packageData = {
            id: packageIdInput.value ? parseInt(packageIdInput.value) : null,
            name: packageNameInput.value,
            price: parseFloat(packagePriceInput.value),
            serviceIds: selectedServices,
            duration: totalDuration // Calculated duration for convenience
        };

        onSubmitCallback(packageData, !!packageIdInput.value);
        packageForm.reset();
    });
};

export const showPackageModal = (packageData = null, hideOnly = false) => {
    if (hideOnly) {
        packageModal.classList.remove('show');
        return;
    }

    packageForm.reset();
    if (packageData) {
        packageModalTitle.textContent = 'Editar Pacote';
        packageIdInput.value = packageData.id;
        packageNameInput.value = packageData.name;
        packagePriceInput.value = packageData.price;
        populatePackageServices(packageData.serviceIds);
    } else {
        packageModalTitle.textContent = 'Criar Pacote';
        packageIdInput.value = '';
        populatePackageServices(); // Clear checkboxes for new package
    }
    packageModal.classList.add('show');
};