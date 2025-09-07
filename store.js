// store.js
let state = {
    currentDate: new Date(),
    services: JSON.parse(localStorage.getItem('services')) || [
        { id: 1, name: 'Manicure', price: 25, duration: 60 },
        { id: 2, name: 'Pedicure', price: 35, duration: 60 },
        { id: 3, name: 'Manicure + Pedicure', price: 55, duration: 120 }
    ],
    clients: JSON.parse(localStorage.getItem('clients')) || [
        { id: 1, name: 'Ana', surname: 'Silva', whatsapp: '(11) 98765-4321' }
    ],
    appointments: JSON.parse(localStorage.getItem('appointments')) || {},
    packages: JSON.parse(localStorage.getItem('packages')) || [],
    promotions: JSON.parse(localStorage.getItem('promotions')) || [],
    appLogoUrl: localStorage.getItem('appLogoUrl') || null // New: Store custom app logo URL
};

const saveState = (key) => {
    localStorage.setItem(key, JSON.stringify(state[key]));
};

// New: Save single item state
const saveItemState = (key, value) => {
    state[key] = value;
    localStorage.setItem(key, value);
};

export const getServices = () => state.services;
export const getClients = () => state.clients;
export const getAppointments = () => state.appointments;
export const getPackages = () => state.packages;
export const getPromotions = () => state.promotions;
export const getAppLogoUrl = () => state.appLogoUrl; // New: Getter for app logo URL

export const setAppLogoUrl = (url) => { // New: Setter for app logo URL
    saveItemState('appLogoUrl', url);
};

export const saveAppointment = (appointmentData) => {
    const { date } = appointmentData;
    if (!state.appointments[date]) {
        state.appointments[date] = [];
    }

    if (appointmentData.id) { // Editing/Rescheduling existing appointment
        state.appointments[date] = state.appointments[date].map(appt => 
            appt.id === appointmentData.id ? appointmentData : appt
        );
    } else { // New appointment
        appointmentData.id = Date.now(); // Assign a unique ID
        state.appointments[date].push(appointmentData);
    }
    saveState('appointments');
    return appointmentData.id; // Return the ID
};

export const deleteAppointment = (date, appointmentId) => {
    if (state.appointments[date]) {
        state.appointments[date] = state.appointments[date].filter(appt => appt.id !== appointmentId);
        if (state.appointments[date].length === 0) {
            delete state.appointments[date]; // Remove day entry if no appointments
        }
        saveState('appointments');
    }
};

export const saveClient = (client) => {
    if (client.id && state.clients.some(c => c.id === client.id)) { // Editing
        state.clients = state.clients.map(c => c.id === client.id ? client : c);
    } else { // Creating
        client.id = Date.now();
        state.clients.push(client);
    }
    saveState('clients');
};

export const saveService = (service) => {
    if (service.id && state.services.some(s => s.id === service.id)) { // Editing
        state.services = state.services.map(s => s.id === service.id ? service : s);
    } else { // Creating
        service.id = Date.now();
        state.services.push(service);
    }
    saveState('services');
};

export const savePackage = (pkg) => {
    if (pkg.id && state.packages.some(p => p.id === pkg.id)) { // Editing
        state.packages = state.packages.map(p => p.id === pkg.id ? pkg : p);
    } else { // Creating
        pkg.id = Date.now();
        state.packages.push(pkg);
    }
    saveState('packages');
};

export const deletePackage = (packageId) => {
    state.packages = state.packages.filter(p => p.id !== packageId);
    saveState('packages');
};

export const savePromotion = (promotion) => {
    if (promotion.id && state.promotions.some(p => p.id === promotion.id)) { // Editing
        state.promotions = state.promotions.map(p => p.id === promotion.id ? promotion : p);
    } else { // Creating
        promotion.id = Date.now();
        state.promotions.push(promotion);
    }
    saveState('promotions');
};

export const deletePromotion = (promotionId) => {
    state.promotions = state.promotions.filter(p => p.id !== promotionId);
    saveState('promotions');
};

export { state };