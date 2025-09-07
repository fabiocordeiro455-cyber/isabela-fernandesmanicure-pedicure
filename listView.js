// listView.js
import { getClients, getServices, getPackages, getPromotions, getAppointments, state } from './store.js';
import { getDiscountedPrice, normalizeWhatsappForLink } from './utils/utils.js';

const listView = document.getElementById('list-view');
const listViewTitle = document.getElementById('list-view-title');
const listViewContent = document.getElementById('list-view-content');
const closeListViewBtn = document.getElementById('close-list-view-btn');

let onEditItemCallback;
let onDeleteItemCallback;

const renderClientList = () => {
    listViewTitle.textContent = 'Lista de Clientes';
    let content = '<ul>';
    getClients().forEach(c => {
        const whatsappNumberForLink = c.whatsapp ? normalizeWhatsappForLink(c.whatsapp) : '';
        const whatsappLink = whatsappNumberForLink ? `<a href="https://wa.me/${whatsappNumberForLink}" target="_blank" class="whatsapp-link"><i class="fab fa-whatsapp"></i> ${c.whatsapp}</a>` : '';
        content += `
            <li>
                <span>${c.name} ${c.surname} ${whatsappLink}</span>
                <button class="edit-btn" data-type="clients" data-id="${c.id}">Editar</button>
            </li>`;
    });
    content += '</ul>';
    listViewContent.innerHTML = content;
};

const renderServiceList = () => {
    listViewTitle.textContent = 'Lista de Serviços';
    let content = '<ul>';
    getServices().forEach(s => {
        const finalPrice = getDiscountedPrice('service', s.id);
        const priceDisplay = finalPrice < s.price ? `<span class="original-price">R$${s.price.toFixed(2)}</span> R$${finalPrice.toFixed(2)}` : `R$${s.price.toFixed(2)}`;
        content += `
            <li>
                <span>${s.name} - ${priceDisplay} (${s.duration} min)</span>
                <button class="edit-btn" data-type="services" data-id="${s.id}">Editar</button>
            </li>`;
    });
    content += '</ul>';
    listViewContent.innerHTML = content;
};

const renderPackageList = () => {
    listViewTitle.textContent = 'Lista de Pacotes';
    let content = '<ul>';
    getPackages().forEach(p => {
        const serviceNames = p.serviceIds.map(id => getServices().find(s => s.id === id)?.name).filter(Boolean).join(', ');
        const finalPrice = getDiscountedPrice('package', p.id);
        const priceDisplay = finalPrice < p.price ? `<span class="original-price">R$${p.price.toFixed(2)}</span> R$${finalPrice.toFixed(2)}` : `R$${p.price.toFixed(2)}`;

        content += `
            <li>
                <div>
                    <strong>${p.name}</strong> - ${priceDisplay}<br>
                    <small>Serviços: ${serviceNames || 'Nenhum'}</small>
                </div>
                <div>
                    <button class="edit-btn" data-type="packages" data-id="${p.id}">Editar</button>
                    <button class="delete-btn" data-type="packages" data-id="${p.id}">Excluir</button>
                </div>
            </li>`;
    });
    content += '</ul>';
    listViewContent.innerHTML = content;
};

const renderPromotionList = () => {
    listViewTitle.textContent = 'Lista de Promoções';
    let content = '<ul>';
    getPromotions().forEach(p => {
        // Optionally list items applied to
        const appliedToItems = p.itemIds.map(itemIdStr => {
            const [type, id] = itemIdStr.split('-');
            if (type === 'service') {
                const service = getServices().find(s => s.id === parseInt(id));
                return service ? `Serviço: ${service.name}` : null;
            } else if (type === 'package') {
                const pkg = getPackages().find(p => p.id === parseInt(id));
                return pkg ? `Pacote: ${pkg.name}` : null;
            }
            return null;
        }).filter(Boolean).join(', ');

        content += `
            <li>
                <div>
                    <strong>${p.name}</strong> - ${p.discount}% de desconto<br>
                    <small>Aplica-se a: ${appliedToItems || 'Nenhum'}</small>
                </div>
                <div>
                    <button class="edit-btn" data-type="promotions" data-id="${p.id}">Editar</button>
                    <button class="delete-btn" data-type="promotions" data-id="${p.id}">Excluir</button>
                </div>
            </li>`;
    });
    content += '</ul>';
    listViewContent.innerHTML = content;
};

// Helper function to get start and end dates for different periods
const getPeriodDates = (currentDate) => {
    const today = new Date(); // Use the actual current date for "today's report"
    today.setHours(0, 0, 0, 0); // Normalize to start of day

    // Current Day
    const startOfDay = new Date(today);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // Current Week (Monday to Sunday) - based on actual 'today'
    const dayOfWeek = today.getDay(); // 0 for Sunday, 1 for Monday
    const diffToMonday = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek); // Calculate difference to get to Monday
    const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // 6 days after Monday is Sunday
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Current Month - based on calendar's date for context
    const calendarDate = new Date(currentDate);
    const startOfMonth = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    // Current Year - based on calendar's date for context
    const startOfYear = new Date(calendarDate.getFullYear(), 0, 1);
    startOfYear.setHours(0, 0, 0, 0);

    const endOfYear = new Date(calendarDate.getFullYear(), 11, 31);
    endOfYear.setHours(23, 59, 59, 999);

    return {
        today: { start: startOfDay, end: endOfDay },
        week: { start: startOfWeek, end: endOfWeek },
        month: { start: startOfMonth, end: endOfMonth },
        year: { start: startOfYear, end: endOfYear }
    };
};

// Helper function to aggregate appointment data
const aggregateAppointments = (appointmentsArray) => {
    let totalAppointments = 0;
    let totalRevenue = 0;
    const itemCounts = {}; // { 'service-1': { count: X, revenue: Y }, 'package-2': { count: Z, revenue: W } }

    appointmentsArray.forEach(appt => {
        totalAppointments++;
        totalRevenue += appt.itemPrice;

        const key = `${appt.type}-${appt.itemId}`;
        if (!itemCounts[key]) {
            itemCounts[key] = { count: 0, revenue: 0, name: appt.itemName };
        }
        itemCounts[key].count++;
        itemCounts[key].revenue += appt.itemPrice;
    });

    // Sort items by revenue (descending)
    const sortedItems = Object.values(itemCounts).sort((a, b) => b.revenue - a.revenue);
    return { totalAppointments, totalRevenue, itemCounts: sortedItems };
};

const renderServiceReport = () => {
    listViewTitle.textContent = 'Relatório de Serviços Agendados';
    let content = '';
    const allAppointments = Object.values(getAppointments()).flat(); // Get all appointments from all dates

    const periods = getPeriodDates(state.currentDate); // Use state.currentDate for context

    // Function to filter appointments for a given period
    const filterAppointmentsByPeriod = (startDate, endDate) => {
        return allAppointments.filter(appt => {
            // Correctly parse YYYY-MM-DD to avoid timezone issues.
            const [year, month, day] = appt.date.split('-').map(Number);
            // Create a local date object at midnight.
            const apptDate = new Date(year, month - 1, day); 
            return apptDate >= startDate && apptDate <= endDate;
        });
    };

    // Helper to render a report section for a specific period
    const renderPeriodReport = (title, appointments) => {
        const { totalAppointments, totalRevenue, itemCounts } = aggregateAppointments(appointments);
        
        if (totalAppointments === 0) {
            return `
                <div class="report-section">
                    <h3>${title}:</h3>
                    <p>Nenhum agendamento para este período.</p>
                </div>`;
        }

        let itemsDetail = '';
        itemCounts.forEach(item => {
            itemsDetail += `<li><span><strong>${item.name}</strong>: ${item.count} agendamento(s) - R$${item.revenue.toFixed(2)}</span></li>`;
        });

        return `
            <div class="report-section">
                <h3>${title}:</h3>
                <p><strong>Total de Agendamentos:</strong> ${totalAppointments}</p>
                <p><strong>Receita Total Estimada:</strong> R$${totalRevenue.toFixed(2)}</p>
                ${itemsDetail ? `<h4>Detalhes por Serviço/Pacote:</h4><ul>${itemsDetail}</ul>` : ''}
            </div>
        `;
    };
    
    // Render reports for specific periods
    const todayAppointments = filterAppointmentsByPeriod(periods.today.start, periods.today.end);
    content += renderPeriodReport(`Relatório do Dia (${periods.today.start.toLocaleDateString('pt-BR')})`, todayAppointments);

    const weekAppointments = filterAppointmentsByPeriod(periods.week.start, periods.week.end);
    content += renderPeriodReport(`Relatório da Semana (De ${periods.week.start.toLocaleDateString('pt-BR')} a ${periods.week.end.toLocaleDateString('pt-BR')})`, weekAppointments);

    const monthAppointments = filterAppointmentsByPeriod(periods.month.start, periods.month.end);
    content += renderPeriodReport(`Relatório do Mês (${periods.month.start.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })})`, monthAppointments);

    const yearAppointments = filterAppointmentsByPeriod(periods.year.start, periods.year.end);
    content += renderPeriodReport(`Relatório do Ano (${periods.year.start.getFullYear()})`, yearAppointments);

    // Overall Report (All Time)
    const { totalAppointments: allTimeAppointments, totalRevenue: allTimeRevenue, itemCounts: allTimeItemCounts } = aggregateAppointments(allAppointments);
    
    let allTimeItemsDetail = '';
    allTimeItemCounts.forEach(item => {
        allTimeItemsDetail += `<li><span><strong>${item.name}</strong>: ${item.count} agendamento(s) - R$${item.revenue.toFixed(2)}</span></li>`;
    });

    content += `
        <div class="report-section">
            <h3>Resumo Geral (Todos os Períodos):</h3>
            <p><strong>Total de Agendamentos:</strong> ${allTimeAppointments}</p>
            <p><strong>Receita Total Estimada:</strong> R$${allTimeRevenue.toFixed(2)}</p>
            ${allTimeItemsDetail ? `<h4>Detalhes por Serviço/Pacote:</h4><ul>${allTimeItemsDetail}</ul>` : ''}
        </div>
    `;

    listViewContent.innerHTML = content;
};

export const showListView = (type) => {
    document.querySelector('.calendar-container').style.display = 'none';
    document.querySelector('.schedule-view').style.display = 'none';
    listView.style.display = 'block';

    switch (type) {
        case 'clients':
            renderClientList();
            break;
        case 'services':
            renderServiceList();
            break;
        case 'packages':
            renderPackageList();
            break;
        case 'promotions':
            renderPromotionList();
            break;
        case 'service-report': // New case for service report
            renderServiceReport();
            break;
        default:
            listViewTitle.textContent = 'Lista Desconhecida';
            listViewContent.innerHTML = '<p>Nenhum item para exibir.</p>';
    }
};

export const hideListView = () => {
    listView.style.display = 'none';
    document.querySelector('.calendar-container').style.display = 'block';
    document.querySelector('.schedule-view').style.display = 'block';
};

export const initListView = (onEdit, onDelete) => {
    onEditItemCallback = onEdit;
    onDeleteItemCallback = onDelete;

    closeListViewBtn.addEventListener('click', hideListView);

    listViewContent.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const type = e.target.dataset.type;
            const id = parseInt(e.target.dataset.id);
            if (onEditItemCallback) {
                onEditItemCallback(type, id);
            }
        }
        if (e.target.classList.contains('delete-btn')) {
            const type = e.target.dataset.type;
            const id = parseInt(e.target.dataset.id);
            if (onDeleteItemCallback) {
                onDeleteItemCallback(type, id);
            }
        }
    });
};