// modals/promotionModal.js
import { getServices, getPackages } from '../store.js';

const promotionModal = document.getElementById('promotion-modal');
const promotionModalTitle = document.getElementById('promotion-modal-title');
const closePromotionModalBtn = promotionModal.querySelector('.close-button');
const promotionForm = document.getElementById('promotion-form');
const promotionIdInput = document.getElementById('promotion-id');
const promotionNameInput = document.getElementById('promotion-name');
const promotionDiscountInput = document.getElementById('promotion-discount');
const promotionItemsList = document.getElementById('promotion-items-list');

let onSubmitCallback;

const populatePromotionItems = (selectedIds = []) => {
    const services = getServices();
    const packages = getPackages();
    let itemsHtml = '';
    services.forEach(s => {
        itemsHtml += `
            <label>
                <input type="checkbox" value="service-${s.id}" ${selectedIds.includes(`service-${s.id}`) ? 'checked' : ''}>
                Serviço: ${s.name}
            </label>
        `;
    });
    packages.forEach(p => {
        itemsHtml += `
            <label>
                <input type="checkbox" value="package-${p.id}" ${selectedIds.includes(`package-${p.id}`) ? 'checked' : ''}>
                Pacote: ${p.name}
            </label>
        `;
    });
    promotionItemsList.innerHTML = itemsHtml;
};

export const initPromotionModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    closePromotionModalBtn.addEventListener('click', () => promotionModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === promotionModal) {
            promotionModal.classList.remove('show');
        }
    });

    promotionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedItems = Array.from(promotionItemsList.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => cb.value);

        const promotion = {
            id: promotionIdInput.value ? parseInt(promotionIdInput.value) : null,
            name: promotionNameInput.value,
            discount: parseInt(promotionDiscountInput.value),
            itemIds: selectedItems
        };

        onSubmitCallback(promotion, !!promotionIdInput.value);
        promotionForm.reset();
    });
};

export const showPromotionModal = (promotionData = null, hideOnly = false) => {
    if (hideOnly) {
        promotionModal.classList.remove('show');
        return;
    }

    promotionForm.reset();
    if (promotionData) {
        promotionModalTitle.textContent = 'Editar Promoção';
        promotionIdInput.value = promotionData.id;
        promotionNameInput.value = promotionData.name;
        promotionDiscountInput.value = promotionData.discount;
        populatePromotionItems(promotionData.itemIds);
    } else {
        promotionModalTitle.textContent = 'Criar Promoção';
        promotionIdInput.value = '';
        populatePromotionItems(); // Clear checkboxes for new promotion
    }
    promotionModal.classList.add('show');
};