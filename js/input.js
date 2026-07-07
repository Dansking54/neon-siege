// Keyboard + mouse input, exposed as a simple polling API.

class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.prevKeys = {};
    this.prevMouseDown = false;
    this.mouse = { x: 0, y: 0, down: false };

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
    });
    canvas.addEventListener('mousedown', () => { this.mouse.down = true; });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // Call once per frame after update logic has consumed wasPressed() checks.
  endFrame() {
    this.prevKeys = { ...this.keys };
    this.prevMouseDown = this.mouse.down;
  }

  isDown(code) {
    return !!this.keys[code];
  }

  wasPressed(code) {
    return !!this.keys[code] && !this.prevKeys[code];
  }

  mouseWasPressed() {
    return this.mouse.down && !this.prevMouseDown;
  }

  getAimAngle(fromX, fromY) {
    return Math.atan2(this.mouse.y - fromY, this.mouse.x - fromX);
  }
}
