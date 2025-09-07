import { populateServiceAndPackageSelect, getDiscountedPrice } from '../utils/utils.js';
import { getClients, getServices, getPackages, getPromotions } from '../store.js';

const bookingModal = document.getElementById('booking-modal');
const closeModalBtn = bookingModal.querySelector('.close-button');
const bookingForm = document.getElementById('booking-form');
const bookingDateInput = document.getElementById('booking-date');
const bookingTimeInput = document.getElementById('booking-time');
const bookingAppointmentIdInput = document.getElementById('booking-appointment-id'); // New
const clientSelect = document.getElementById('client-select');
const serviceSelect = document.getElementById('service-select');

let onSubmitCallback;

const populateClientSelect = (selectedClientId = null) => {
    const clients = getClients();
    clientSelect.innerHTML = '<option value="">Selecione um cliente</option>';
    if (clients.length === 0) {
        clientSelect.innerHTML += '<option value="" disabled>Nenhum cliente cadastrado</option>';
        clientSelect.disabled = true;
    } else {
        clientSelect.disabled = false;
        clients.forEach(c => {
            const option = document.createElement('option');
            option.value = c.id;
            option.textContent = `${c.name} ${c.surname}`;
            clientSelect.appendChild(option);
        });
    }
    if (selectedClientId) {
        clientSelect.value = selectedClientId;
    }
};

export const initBookingModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    closeModalBtn.addEventListener('click', () => bookingModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === bookingModal) {
            bookingModal.classList.remove('show');
        }
    });

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const selectedClientId = parseInt(clientSelect.value);
        if (isNaN(selectedClientId)) {
            alert('Por favor, selecione um cliente.');
            return;
        }

        const client = getClients().find(c => c.id === selectedClientId);
        if (!client) {
            alert('Cliente não encontrado.');
            return;
        }

        const [type, itemId] = serviceSelect.value.split('-');
        let item, itemName;
        if (type === 'service') {
            item = getServices().find(s => s.id === parseInt(itemId));
            itemName = item ? item.name : 'Serviço desconhecido';
        } else if (type === 'package') {
            item = getPackages().find(p => p.id === parseInt(itemId));
            itemName = item ? `Pacote: ${item.name}` : 'Pacote desconhecido';
        } else {
            alert('Tipo de serviço/pacote inválido.');
            return;
        }

        const finalPrice = getDiscountedPrice(type, parseInt(itemId));

        const appointmentId = bookingAppointmentIdInput.value ? parseInt(bookingAppointmentIdInput.value) : null; // New: Get ID

        const newAppointment = {
            id: appointmentId, // New: Include ID for updates
            date: bookingDateInput.value,
            time: bookingTimeInput.value,
            clientId: client.id,
            clientName: client.name,
            clientSurname: client.surname,
            clientWhatsapp: client.whatsapp,
            type: type,
            itemId: parseInt(itemId),
            itemName: itemName,
            itemPrice: finalPrice
        };
        
        onSubmitCallback(newAppointment);
        bookingForm.reset();
        bookingAppointmentIdInput.value = ''; // New: Clear ID after submission
    });
};

export const showBookingModal = (date = null, time = null, hideOnly = false, appointmentToReschedule = null) => { // Updated signature
    if (hideOnly) {
        bookingModal.classList.remove('show');
        return;
    }

    bookingForm.reset();
    bookingAppointmentIdInput.value = ''; // Always clear ID first

    populateServiceAndPackageSelect(); // Always populate options

    if (appointmentToReschedule) {
        bookingAppointmentIdInput.value = appointmentToReschedule.id;
        bookingDateInput.value = appointmentToReschedule.date; // Original date for reference
        bookingTimeInput.value = appointmentToReschedule.time; // Original time for reference
        populateClientSelect(appointmentToReschedule.clientId);
        serviceSelect.value = `${appointmentToReschedule.type}-${appointmentToReschedule.itemId}`;
        // Change the modal title for reschedule
        bookingModal.querySelector('h2').textContent = 'Reagendar Horário';
    } else if (date && time) {
        bookingDateInput.value = date;
        bookingTimeInput.value = time;
        populateClientSelect();
        clientSelect.value = '';
        serviceSelect.value = '';
        bookingModal.querySelector('h2').textContent = 'Agendar Horário';
    } else {
        // This case should ideally not happen if called correctly
        return; 
    }
    bookingModal.classList.add('show');
};