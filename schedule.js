// schedule.js
import { state } from './store.js';

const timeSlotsEl = document.getElementById('time-slots');
const appointmentsListEl = document.getElementById('appointments-list');

let onTimeSlotSelectedCallback;
let onRescheduleCallback; // New: Callback for reschedule
let onCancelCallback;     // New: Callback for cancel

const generateTimeSlots = (selectedDate) => {
    timeSlotsEl.innerHTML = '';
    const dayAppointments = state.appointments[selectedDate] || [];
    const workHours = { start: 9, end: 18 }; // 9 AM to 6 PM

    for (let hour = workHours.start; hour < workHours.end; hour++) {
        for (let min of [0, 30]) {
            const time = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
            
            const isBooked = dayAppointments.some(appt => {
                const apptStart = appt.time;
                let item;
                if (appt.type === 'package') {
                    item = state.packages.find(p => p.id === appt.itemId);
                } else {
                    item = state.services.find(s => s.id === appt.itemId);
                }
                const apptDuration = item ? item.duration : 60;
                
                const [startH, startM] = apptStart.split(':').map(Number);
                const apptStartTime = new Date();
                apptStartTime.setHours(startH, startM, 0, 0);

                const apptEndTime = new Date(apptStartTime.getTime() + apptDuration * 60000);

                const [slotH, slotM] = time.split(':').map(Number);
                const slotTime = new Date();
                slotTime.setHours(slotH, slotM, 0, 0);
                
                return slotTime >= apptStartTime && slotTime < apptEndTime;
            });

            const slot = document.createElement('button');
            slot.classList.add('time-slot');
            slot.textContent = time;
            slot.dataset.time = time;

            if (isBooked) {
                slot.classList.add('booked');
                slot.disabled = true;
            }
            timeSlotsEl.appendChild(slot);
        }
    }
};

export const renderAppointments = (selectedDate) => {
    appointmentsListEl.innerHTML = '';
    const dayAppointments = state.appointments[selectedDate] || [];

    if (dayAppointments.length === 0) {
        appointmentsListEl.innerHTML = '<li>Nenhum agendamento para este dia.</li>';
        return;
    }

    // Sort appointments by time
    dayAppointments.sort((a, b) => a.time.localeCompare(b.time));

    dayAppointments.forEach(appt => {
        let item, itemName;
        if(appt.type === 'package') {
            item = state.packages.find(p => p.id === appt.itemId);
            itemName = item ? `Pacote: ${item.name}` : 'Pacote desconhecido';
        } else {
            item = state.services.find(s => s.id === appt.itemId);
            itemName = item ? item.name : 'Serviço desconhecido';
        }
        
        const li = document.createElement('li');
        li.dataset.appointmentId = appt.id; // Set data-id for the appointment
        li.innerHTML = `
            <div>
                <div class="client-info">${appt.time} - ${appt.clientName} ${appt.clientSurname}</div>
                <div class="service-info">${itemName}</div>
            </div>
            <div>
                <button class="reschedule-btn" data-appointment-id="${appt.id}">Reagendar</button>
                <button class="cancel-btn" data-appointment-id="${appt.id}">Cancelar</button>
            </div>
        `;
        appointmentsListEl.appendChild(li);
    });
};

export const renderSchedule = (date) => {
    generateTimeSlots(date);
    renderAppointments(date);
};

export const initScheduleControls = (onTimeSlotSelect, onReschedule, onCancel) => { // Updated signature
    onTimeSlotSelectedCallback = onTimeSlotSelect;
    onRescheduleCallback = onReschedule; // Assign new callbacks
    onCancelCallback = onCancel;         // Assign new callbacks

    timeSlotsEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('time-slot') && !e.target.disabled) {
            const selectedTime = e.target.dataset.time;
            onTimeSlotSelectedCallback(selectedTime);
        }
    });

    // New: Event listeners for reschedule and cancel buttons
    appointmentsListEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('reschedule-btn')) {
            const appointmentId = parseInt(e.target.dataset.appointmentId);
            if (onRescheduleCallback) {
                onRescheduleCallback(appointmentId);
            }
        }
        if (e.target.classList.contains('cancel-btn')) {
            const appointmentId = parseInt(e.target.dataset.appointmentId);
            if (onCancelCallback) {
                onCancelCallback(appointmentId);
            }
        }
    });
};