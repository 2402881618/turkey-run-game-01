// Turkey Trot — keyboard and mouse input. The game reads this one object;
// nothing else touches keydown/mousedown directly.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.justPressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseClicked = false;
    this.mouseDown = false;

    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.justPressed.add(event.code);
      this.keysDown.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keysDown.delete(event.code);
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.mouseDown = true;
      this.mouseClicked = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
    canvas.addEventListener('touchstart', (event) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = event.touches[0];
      this.mouseX = ((touch.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((touch.clientY - rect.top) / rect.height) * canvas.height;
      this.mouseClicked = true;
    }, { passive: false });
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  get jumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
  }

  get dashPressed() {
    return this.wasPressed('ShiftLeft') || this.wasPressed('ShiftRight') || this.wasPressed('KeyX');
  }

  get hiding() {
    return this.isDown('ArrowDown') || this.isDown('KeyS') || this.isDown('ControlLeft');
  }

  get moveLeft() {
    return this.isDown('ArrowLeft') || this.isDown('KeyA');
  }

  get moveRight() {
    return this.isDown('ArrowRight') || this.isDown('KeyD');
  }

  get pausePressed() {
    return this.wasPressed('KeyP') || this.wasPressed('Escape');
  }

  get mutePressed() {
    return this.wasPressed('KeyM');
  }

  get restartPressed() {
    return this.wasPressed('KeyR') || this.wasPressed('Space') || this.wasPressed('Enter');
  }

  consumeClick() {
    const clicked = this.mouseClicked;
    this.mouseClicked = false;
    return clicked;
  }

  // Called once per frame after the game has read the input.
  endFrame() {
    this.justPressed.clear();
    this.mouseClicked = false;
  }

  isInside(x, y, width, height) {
    return this.mouseX >= x && this.mouseX <= x + width && this.mouseY >= y && this.mouseY <= y + height;
  }
}
