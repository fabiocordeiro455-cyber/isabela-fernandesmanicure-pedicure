export const createAnimatedElements = () => {
    const container = document.querySelector('.background-animation');
    const elements = 20;
    for (let i = 0; i < elements; i++) {
        const el = document.createElement('img');
        el.src = i % 2 === 0 ? 'leaf.png' : 'flower.png';
        el.classList.add('animated-element');
        el.style.left = `${Math.random() * 100}vw`;
        el.style.width = `${Math.random() * 40 + 20}px`;
        el.style.animationDuration = `${Math.random() * 10 + 10}s`;
        el.style.animationDelay = `${Math.random() * 10}s`;
        container.appendChild(el);
    }
};

