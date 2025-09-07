// modals/loginModal.js
const loginModal = document.getElementById('login-modal');
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('password-input');
const loginErrorMessage = document.getElementById('login-error-message');

let onSubmitCallback;

export const initLoginModal = (onSubmit) => {
    onSubmitCallback = onSubmit;

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = passwordInput.value;
        onSubmitCallback(password);
    });
};

export const showLoginModal = () => {
    loginModal.classList.add('show');
    passwordInput.value = '';
    loginErrorMessage.textContent = ''; // Clear previous error messages
    loginErrorMessage.style.display = 'none';
};

export const hideLoginModal = () => {
    loginModal.classList.remove('show');
};

export const setLoginErrorMessage = (message) => {
    loginErrorMessage.textContent = message;
    loginErrorMessage.style.display = 'block';
};