// calendar.js
import { state } from './store.js';

const monthYearEl = document.getElementById('month-year');
const calendarDaysEl = document.getElementById('calendar-days');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');

let onDateSelectedCallback; // Callback function to notify when a date is selected

export const renderCalendar = (currentDate) => {
    const date = new Date(currentDate);
    date.setDate(1);
    const month = date.getMonth();
    const year = date.getFullYear();

    monthYearEl.textContent = `${date.toLocaleString('default', { month: 'long' })} ${year}`;

    const firstDayIndex = date.getDay();
    const lastDayDate = new Date(year, month + 1, 0);
    const lastDay = lastDayDate.getDate();
    const lastDayIndex = lastDayDate.getDay();
    const prevLastDay = new Date(year, month, 0).getDate();

    calendarDaysEl.innerHTML = '';

    for (let x = firstDayIndex; x > 0; x--) {
        calendarDaysEl.innerHTML += `<div class="prev-month">${prevLastDay - x + 1}</div>`;
    }

    const today = new Date();
    for (let i = 1; i <= lastDay; i++) {
        let dayClass = '';
        if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayClass = 'today';
        }
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        if (state.appointments[dateStr] && state.appointments[dateStr].length > 0) {
            dayClass += ' has-appointment';
        }
        calendarDaysEl.innerHTML += `<div class="${dayClass.trim()}" data-date="${dateStr}">${i}</div>`;
    }

    for (let j = 1; j < 7 - lastDayIndex; j++) {
        calendarDaysEl.innerHTML += `<div class="next-month">${j}</div>`;
    }
};

export const initCalendarControls = (initialDate, onMonthChange, onDateSelect) => {
    state.currentDate = initialDate;
    onDateSelectedCallback = onDateSelect;

    prevMonthBtn.addEventListener('click', () => {
        state.currentDate.setMonth(state.currentDate.getMonth() - 1);
        onMonthChange(new Date(state.currentDate)); // Pass a new Date object
    });

    nextMonthBtn.addEventListener('click', () => {
        state.currentDate.setMonth(state.currentDate.getMonth() + 1);
        onMonthChange(new Date(state.currentDate)); // Pass a new Date object
    });
    
    calendarDaysEl.addEventListener('click', (e) => {
        if (e.target.textContent && !e.target.classList.contains('prev-month') && !e.target.classList.contains('next-month')) {
            const selectedDateStr = e.target.dataset.date;
            
            document.querySelectorAll('.calendar-days div').forEach(d => d.classList.remove('selected'));
            e.target.classList.add('selected');

            onDateSelectedCallback(selectedDateStr);
        }
    });
};