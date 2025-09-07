const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const sideMenu = document.getElementById('side-menu');
const overlay = document.querySelector('.overlay');

let onMenuActionCallback;

export const initNavigation = (onMenuAction) => {
    onMenuActionCallback = onMenuAction;

    menuToggle.addEventListener('click', () => {
        sideMenu.classList.add('open');
        overlay.classList.add('show');
    });

    menuClose.addEventListener('click', () => {
        sideMenu.classList.remove('open');
        overlay.classList.remove('show');
    });
    
    overlay.addEventListener('click', () => {
        sideMenu.classList.remove('open');
        overlay.classList.remove('show');
    });
    
    sideMenu.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            e.preventDefault();
            const action = e.target.dataset.action;
            
            sideMenu.classList.remove('open');
            overlay.classList.remove('show');

            onMenuActionCallback(action);
        }
    });
};

