// ==========================================================================
// UNU CAMPUS ADVENTURE — INPUT SYSTEM (BUFFERING & COYOTE TIME)
// ==========================================================================

export class InputManager {
  constructor() {
    this.keys = {};
    this.justPressed = {};
    this.jumpBufferTime = 0; // jump buffering window in seconds
    this.JUMP_BUFFER_DURATION = 0.14; // 140ms jump buffer

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }

  _onKeyDown(e) {
    // Prevent default scrolling for game keys
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    if (!this.keys[e.code]) {
      this.justPressed[e.code] = true;
    }
    this.keys[e.code] = true;

    // Trigger jump buffer if jump key pressed
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      this.jumpBufferTime = this.JUMP_BUFFER_DURATION;
    }
  }

  _onKeyUp(e) {
    this.keys[e.code] = false;
  }

  update(dt) {
    if (this.jumpBufferTime > 0) {
      this.jumpBufferTime -= dt;
    }
  }

  clearJustPressed() {
    this.justPressed = {};
  }

  get isLeft() {
    return !!(this.keys['ArrowLeft'] || this.keys['KeyA']);
  }

  get isRight() {
    return !!(this.keys['ArrowRight'] || this.keys['KeyD']);
  }

  get isJumpHeld() {
    return !!(this.keys['Space'] || this.keys['KeyW'] || this.keys['ArrowUp']);
  }

  get hasBufferedJump() {
    return this.jumpBufferTime > 0;
  }

  consumeBufferedJump() {
    this.jumpBufferTime = 0;
  }

  get isJumpJustPressed() {
    return !!(this.justPressed['Space'] || this.justPressed['KeyW'] || this.justPressed['ArrowUp']);
  }

  consumeJumpJustPressed() {
    this.justPressed['Space'] = false;
    this.justPressed['KeyW'] = false;
    this.justPressed['ArrowUp'] = false;
  }

  get isInteractJustPressed() {
    return !!(this.justPressed['KeyE'] || this.justPressed['KeyF'] || this.justPressed['Enter']);
  }

  consumeInteractJustPressed() {
    this.justPressed['KeyE'] = false;
    this.justPressed['KeyF'] = false;
    this.justPressed['Enter'] = false;
  }

  isJustPressed(code) {
    return !!this.justPressed[code];
  }
}

