// utils/audioPlayer.js
let audioContext;
let buffers = {};

const initAudioContext = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
};

export const loadSound = async (name, url) => {
    if (!audioContext) {
        initAudioContext();
    }
    if (buffers[name]) {
        return; // Already loaded
    }
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        buffers[name] = audioBuffer;
        console.log(`Sound "${name}" loaded.`);
    } catch (error) {
        console.error(`Error loading sound "${name}":`, error);
    }
};

export const playSound = (name) => {
    if (!audioContext) {
        initAudioContext();
    }
    const buffer = buffers[name];
    if (buffer) {
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
    } else {
        console.warn(`Sound "${name}" not loaded.`);
    }
};