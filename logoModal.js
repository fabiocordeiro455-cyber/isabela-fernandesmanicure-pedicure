// modals/logoModal.js
const logoModal = document.getElementById('logo-modal');
const closeLogoModalBtn = logoModal.querySelector('.close-button');
const logoForm = document.getElementById('logo-form');
const logoFileInput = document.getElementById('logo-file-input');
const logoPreview = document.getElementById('logo-preview');
const saveLogoBtn = document.getElementById('save-logo-btn');
const removeLogoBtn = document.getElementById('remove-logo-btn');

let onSubmitCallback;
let onRemoveCallback;

const updatePreview = (url) => {
    if (url) {
        logoPreview.src = url;
        logoPreview.style.display = 'block';
    } else {
        logoPreview.src = '';
        logoPreview.style.display = 'none';
    }
};

export const initLogoModal = (onSubmit, onRemove) => {
    onSubmitCallback = onSubmit;
    onRemoveCallback = onRemove;

    closeLogoModalBtn.addEventListener('click', () => logoModal.classList.remove('show'));
    window.addEventListener('click', (event) => {
        if (event.target === logoModal) {
            logoModal.classList.remove('show');
        }
    });

    logoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // The logo data URL is already on the preview image's src.
        // We submit that, so we can save even if no new file is selected.
        const url = logoPreview.src;
        if (url && !url.endsWith('#')) { // Check if there's a valid src
             onSubmitCallback(url);
        } else {
            // If there's no preview, it means no file was selected and there was no previous logo.
            // Do nothing, or remove if that's the desired behavior. Let's just close.
        }
        logoModal.classList.remove('show');
    });

    removeLogoBtn.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja remover a logo personalizada?')) {
            onRemoveCallback();
            logoModal.classList.remove('show');
        }
    });

    logoFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                updatePreview(event.target.result); // event.target.result is the data URL
            };
            reader.readAsDataURL(file);
        }
    });
};

export const showLogoModal = (currentLogoUrl = null, hideOnly = false) => {
    if (hideOnly) {
        logoModal.classList.remove('show');
        return;
    }
    
    logoFileInput.value = ''; // Clear file input
    updatePreview(currentLogoUrl);
    logoModal.classList.add('show');
};