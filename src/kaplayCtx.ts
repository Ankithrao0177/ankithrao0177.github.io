import kaplay from 'kaplay';

const canvas = document.getElementById("game");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Canvas element with id "game" not found');
}

export const k = kaplay({
    global: false,
    touchToMouse: true,
    canvas,
    debug: false,
});