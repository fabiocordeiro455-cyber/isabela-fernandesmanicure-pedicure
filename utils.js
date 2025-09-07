import { getServices, getPackages, getPromotions } from './../store.js';

export const getDiscountedPrice = (type, itemId) => {
    const services = getServices();
    const packages = getPackages();
    const promotions = getPromotions();

    const item = type === 'service' ? services.find(s => s.id === itemId) : packages.find(p => p.id === itemId);
    if (!item) return 0;

    let finalPrice = item.price;
    const activePromotion = promotions.find(promo => promo.itemIds.includes(`${type}-${itemId}`));
    
    if (activePromotion) {
        finalPrice = finalPrice * (1 - activePromotion.discount / 100);
    }
    return finalPrice;
};

export const populateServiceAndPackageSelect = () => {
    const services = getServices();
    const packages = getPackages();
    const serviceSelect = document.getElementById('service-select');
    if (!serviceSelect) return;

    let options = '';
    services.forEach(s => {
        const finalPrice = getDiscountedPrice('service', s.id);
        const priceString = finalPrice < s.price ? `<span class="original-price">R$${s.price.toFixed(2)}</span> R$${finalPrice.toFixed(2)}` : `R$${s.price.toFixed(2)}`;
        options += `<option value="service-${s.id}">${s.name} - ${priceString}</option>`;
    });
    packages.forEach(p => {
        const finalPrice = getDiscountedPrice('package', p.id);
        const priceString = finalPrice < p.price ? `<span class="original-price">R$${p.price.toFixed(2)}</span> R$${finalPrice.toFixed(2)}` : `R$${p.price.toFixed(2)}`;
        options += `<option value="package-${p.id}">Pacote: ${p.name} - ${priceString}</option>`;
    });
    serviceSelect.innerHTML = options;
};

/**
 * Normalizes a WhatsApp number for link generation, ensuring it uses the +55 11 prefix.
 * It attempts to extract the local 8 or 9 digit number from the input,
 * and then prepends '5511' (Brazil country code + DDD 11).
 * @param {string} rawWhatsapp The raw WhatsApp number string from storage.
 * @returns {string} The normalized number suitable for a 'wa.me' link.
 */
export const normalizeWhatsappForLink = (rawWhatsapp) => {
    if (!rawWhatsapp) return '';
    let digitsOnly = rawWhatsapp.replace(/\D/g, '');

    // If the number already contains '55' and a DDD (12-13 digits total),
    // strip the '55' and the current DDD to get just the local number.
    // Example: '5521987654321' -> '987654321'
    if (digitsOnly.length >= 12 && digitsOnly.startsWith('55')) {
        digitsOnly = digitsOnly.substring(4); // Remove '55' and the next two DDD digits
    } 
    // If the number contains only a DDD and the local number (10-11 digits total),
    // strip the current DDD to get just the local number.
    // Example: '21987654321' -> '987654321'
    else if (digitsOnly.length === 11 || digitsOnly.length === 10) { 
        digitsOnly = digitsOnly.substring(2); // Remove the first two digits (DDD)
    }
    // If it's an 8 or 9 digit number, it's likely just the local number, so no stripping needed.

    // Always prepend '5511' as requested by the user.
    return `5511${digitsOnly}`;
};