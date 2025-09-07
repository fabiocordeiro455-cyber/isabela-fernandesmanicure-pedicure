import { state, saveAppointment, deleteAppointment, saveClient, saveService, savePackage, savePromotion, deletePackage, deletePromotion, getAppLogoUrl, setAppLogoUrl } from './store.js';
import { renderCalendar, initCalendarControls } from './calendar.js';
import { renderSchedule, renderAppointments, initScheduleControls } from './schedule.js';
import { initNavigation } from './navigation.js';
import { createAnimatedElements } from './animation.js';
import { initBookingModal, showBookingModal } from './modals/bookingModal.js';
import { initClientModal, showClientModal } from './modals/clientModal.js';
import { initServiceModal, showServiceModal } from './modals/serviceModal.js';
import { initPackageModal, showPackageModal } from './modals/packageModal.js';
import { initPromotionModal, showPromotionModal } from './modals/promotionModal.js';
import { initListView, showListView, hideListView } from './listView.js';
import { populateServiceAndPackageSelect, normalizeWhatsappForLink } from './utils/utils.js';
import { loadSound, playSound } from './utils/audioPlayer.js';
import { initLogoModal, showLogoModal } from './modals/logoModal.js';
import { initLoginModal, showLoginModal, hideLoginModal, setLoginErrorMessage } from './modals/loginModal.js';

document.addEventListener('DOMContentLoaded', () => {
    let selectedDate = null; // Store the currently selected date string (YYYY-MM-DD)
    const appLogoImg = document.getElementById('app-logo');
    const appTitleH1 = document.getElementById('app-title');
    const bookingModal = document.getElementById('booking-modal'); // Get reference to booking modal
    const appContent = document.getElementById('app-content'); // Reference to the main app content wrapper

    // Hardcoded password
    const CORRECT_PASSWORD = '090299';

    // Function to render the app logo or title
    const renderAppLogo = () => {
        const logoUrl = getAppLogoUrl();
        if (logoUrl) {
            appLogoImg.src = logoUrl;
            appLogoImg.style.display = 'block';
            appTitleH1.style.display = 'none';
        } else {
            appLogoImg.src = '';
            appLogoImg.style.display = 'none';
            appTitleH1.style.display = 'block';
        }
    };

    // --- Callbacks for inter-module communication ---

    const handleDateSelected = (dateStr) => {
        selectedDate = dateStr;
        document.getElementById('schedule-date').textContent = new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        renderSchedule(dateStr);
        renderAppointments(dateStr);
    };

    const handleTimeSlotSelected = (time) => {
        if (selectedDate) {
            showBookingModal(selectedDate, time);
        } else {
            alert('Por favor, selecione uma data primeiro.');
        }
    };

    const findAppointmentOriginalDate = (appointmentId) => {
        for (const date in state.appointments) {
            const found = state.appointments[date].find(appt => appt.id === appointmentId);
            if (found) {
                return date;
            }
        }
        return null;
    };

    const handleBookingSubmit = (appointmentData) => {
        // If appointmentData has an ID, it's a reschedule/update. Otherwise, it's a new booking.
        const isReschedule = !!appointmentData.id;
        let originalDate = null;
        if (isReschedule) {
            originalDate = findAppointmentOriginalDate(appointmentData.id);
        }
        
        saveAppointment(appointmentData); // This function now handles both create and update

        showBookingModal(null, null, true); // Hide modal

        // If it was a reschedule and the date changed, we need to delete from the original date
        if (isReschedule && originalDate && originalDate !== appointmentData.date) {
            deleteAppointment(originalDate, appointmentData.id);
        }

        renderSchedule(selectedDate);
        renderCalendar(state.currentDate); // Re-render calendar to update appointment dots

        // WhatsApp Confirmation
        if (appointmentData.clientWhatsapp) {
            // Use the new utility function to normalize the WhatsApp number for the link
            const cleanedWhatsapp = normalizeWhatsappForLink(appointmentData.clientWhatsapp);
            
            const dateParts = appointmentData.date.split('-');
            const year = parseInt(dateParts[0]);
            const month = parseInt(dateParts[1]) - 1; 
            const day = parseInt(dateParts[2]);

            const dateObject = new Date(year, month, day); 
            const formattedDate = dateObject.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

            const actionText = isReschedule ? "reagendado" : "confirmado";
            const message = `Olá ${appointmentData.clientName} ${appointmentData.clientSurname}, seu agendamento foi ${actionText}!\n\n` +
                            `*Serviço/Pacote:* ${appointmentData.itemName}\n` +
                            `*Data:* ${formattedDate}\n` +
                            `*Horário:* ${appointmentData.time}\n` +
                            `*Valor:* R$${appointmentData.itemPrice.toFixed(2)}\n\n` +
                            `Aguardamos você! 😉`;
            const encodedMessage = encodeURIComponent(message);
            const whatsappUrl = `https://wa.me/${cleanedWhatsapp}?text=${encodedMessage}`;
            window.open(whatsappUrl, '_blank');
            playSound('confirmation'); 
        } else {
            alert('Cliente não possui número de WhatsApp cadastrado para enviar a confirmação.');
        }
    };

    const handleRescheduleAppointment = (appointmentId) => {
        const originalDate = findAppointmentOriginalDate(appointmentId);
        if (originalDate) {
            const appointmentToReschedule = state.appointments[originalDate].find(appt => appt.id === appointmentId);
            if (appointmentToReschedule) {
                // Open booking modal, pre-filled, and allow picking new date/time
                // The current `selectedDate` is used as the initial date for the modal,
                // but the modal will allow choosing a new date/time.
                showBookingModal(selectedDate, null, false, appointmentToReschedule);
            }
        } else {
            alert('Agendamento não encontrado para reagendamento.');
        }
    };

    const handleCancelAppointment = (appointmentId) => {
        if (confirm('Tem certeza que deseja cancelar este agendamento?')) {
            const originalDate = findAppointmentOriginalDate(appointmentId);
            if (originalDate) {
                deleteAppointment(originalDate, appointmentId);
                renderSchedule(selectedDate);
                renderCalendar(state.currentDate);
                playSound('confirmation');
            } else {
                alert('Agendamento não encontrado para cancelamento.');
            }
        }
    };

    const handleClientSubmit = (clientData, isEdit) => {
        saveClient(clientData);
        showClientModal(null, true); // Hide modal
        if (document.getElementById('list-view').style.display === 'block' && document.getElementById('list-view-title').textContent === 'Lista de Clientes') {
            showListView('clients');
        }
        // If a booking modal is open, ensure client select is updated
        // This might be an overkill, but ensures consistency.
        // `populateServiceAndPackageSelect` calls populateClientSelect internally now.
        if (bookingModal.classList.contains('show')) {
            const bookingDateInput = document.getElementById('booking-date');
            const bookingTimeInput = document.getElementById('booking-time');
            const bookingAppointmentIdInput = document.getElementById('booking-appointment-id');
            const clientSelect = document.getElementById('client-select');
            const serviceSelect = document.getElementById('service-select');

            showBookingModal(bookingDateInput.value, bookingTimeInput.value, false, {
                id: bookingAppointmentIdInput.value ? parseInt(bookingAppointmentIdInput.value) : null,
                clientId: parseInt(clientSelect.value), // Keep current client selection if any
                type: serviceSelect.value.split('-')[0],
                itemId: parseInt(serviceSelect.value.split('-')[1]),
                date: bookingDateInput.value,
                time: bookingTimeInput.value,
                // Other fields are not directly needed for just refreshing client list
            });
        }
    };

    const handleServiceSubmit = (serviceData, isEdit) => {
        saveService(serviceData);
        showServiceModal(null, true); // Hide modal
        populateServiceAndPackageSelect(); // Refresh dropdowns
        if (document.getElementById('list-view').style.display === 'block' && document.getElementById('list-view-title').textContent === 'Lista de Serviços') {
            showListView('services');
        }
    };

    const handlePackageSubmit = (packageData, isEdit) => {
        savePackage(packageData);
        showPackageModal(null, true); // Hide modal
        populateServiceAndPackageSelect(); // Refresh dropdowns
        if (document.getElementById('list-view').style.display === 'block' && document.getElementById('list-view-title').textContent === 'Lista de Pacotes') {
            showListView('packages');
        }
    };

    const handlePromotionSubmit = (promotionData, isEdit) => {
        savePromotion(promotionData);
        showPromotionModal(null, true); // Hide modal
        populateServiceAndPackageSelect(); // Refresh prices in booking form
        if (document.getElementById('list-view').style.display === 'block' && document.getElementById('list-view-title').textContent === 'Lista de Promoções') {
            showListView('promotions');
        }
    };

    const handleLogoSubmit = (url) => {
        setAppLogoUrl(url);
        renderAppLogo();
    };

    const handleLogoRemove = () => {
        setAppLogoUrl(null);
        renderAppLogo();
    };

    const handleMenuAction = (action) => {
        switch (action) {
            case 'add-client':
                showClientModal();
                break;
            case 'list-clients':
                showListView('clients');
                break;
            case 'delete-client':
                alert('Funcionalidade "Excluir Cliente" ainda não implementada.');
                break;
            case 'add-service':
                showServiceModal();
                break;
            case 'list-services':
                showListView('services');
                break;
            case 'delete-service':
                alert('Funcionalidade "Excluir Serviço" ainda não implementada.');
                break;
            case 'add-package':
                showPackageModal();
                break;
            case 'list-packages':
                showListView('packages');
                break;
            case 'add-promotion':
                showPromotionModal();
                break;
            case 'list-promotions':
                showListView('promotions');
                break;
            case 'view-service-report': // New action
                showListView('service-report');
                break;
            case 'download-app':
                alert('Para "baixar o app", você pode usar a opção "Adicionar à tela inicial" ou "Instalar aplicativo" do seu navegador. Isso transformará este site em um ícone de aplicativo no seu dispositivo!');
                break;
            case 'configure-logo':
                showLogoModal(getAppLogoUrl());
                break;
            case 'edit-client':
                const clientId = arguments[1];
                const clientToEdit = state.clients.find(c => c.id === clientId);
                if (clientToEdit) showClientModal(clientToEdit);
                break;
            case 'edit-service':
                const serviceId = arguments[1];
                const serviceToEdit = state.services.find(s => s.id === serviceId);
                if (serviceToEdit) showServiceModal(serviceToEdit);
                break;
            case 'edit-package':
                const packageId = arguments[1];
                const packageToEdit = state.packages.find(p => p.id === packageId);
                if (packageToEdit) showPackageModal(packageToEdit);
                break;
            case 'edit-promotion':
                const promotionId = arguments[1];
                const promotionToEdit = state.promotions.find(p => p.id === promotionId);
                if (promotionToEdit) showPromotionModal(promotionToEdit);
                break;
            case 'delete-package':
                const pkgIdToDelete = arguments[1];
                if (confirm('Tem certeza que deseja excluir este pacote?')) {
                    deletePackage(pkgIdToDelete);
                    showListView('packages');
                    populateServiceAndPackageSelect();
                }
                break;
            case 'delete-promotion':
                const promoIdToDelete = arguments[1];
                if (confirm('Tem certeza que deseja excluir esta promoção?')) {
                    deletePromotion(promoIdToDelete);
                    showListView('promotions');
                    populateServiceAndPackageSelect();
                }
                break;
            default:
                break;
        }
    };

    // --- Core app initialization function (called after login) ---
    const initializeApp = () => {
        // Load sound effects
        loadSound('confirmation', '/confirmation_sound.mp3');

        // Initialize all modules with necessary callbacks
        initCalendarControls(state.currentDate, (newDate) => {
            state.currentDate = newDate; // Update shared state
            renderCalendar(state.currentDate);
        }, handleDateSelected);

        initScheduleControls(handleTimeSlotSelected, handleRescheduleAppointment, handleCancelAppointment);
        initBookingModal(handleBookingSubmit);
        initClientModal(handleClientSubmit);
        initServiceModal(handleServiceSubmit);
        initPackageModal(handlePackageSubmit);
        initPromotionModal(handlePromotionSubmit);
        initLogoModal(handleLogoSubmit, handleLogoRemove);
        initNavigation(handleMenuAction);
        initListView(
            (type, id) => handleMenuAction(`edit-${type.slice(0, -1)}`, id), // Generic edit (e.g., 'edit-client')
            (type, id) => { // Generic delete (only packages and promotions for now)
                if (type === 'packages') {
                    handleMenuAction('delete-package', id);
                } else if (type === 'promotions') {
                    handleMenuAction('delete-promotion', id);
                } else {
                    alert(`Excluir ${type.slice(0, -1)}s ainda não implementado.`);
                }
            }
        );

        // Initial renders
        renderCalendar(state.currentDate);
        populateServiceAndPackageSelect(); // Populate for booking modal, initially.
        createAnimatedElements();
        renderAppLogo(); // Render app logo on load
    };

    // --- Login Handlers ---
    const handleLoginSubmit = (password) => {
        if (password === CORRECT_PASSWORD) {
            sessionStorage.setItem('isLoggedIn', 'true');
            hideLoginModal();
            appContent.classList.remove('hidden'); // Show main app content
            initializeApp(); // Initialize the rest of the app
        } else {
            setLoginErrorMessage('Senha incorreta. Tente novamente.');
        }
    };

    // --- Check login status on load ---
    initLoginModal(handleLoginSubmit); // Initialize login modal first

    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        appContent.classList.remove('hidden'); // Show main app content immediately
        initializeApp();
    } else {
        showLoginModal(); // Show login modal first
        // The rest of the app initialization will happen in handleLoginSubmit
    }
});