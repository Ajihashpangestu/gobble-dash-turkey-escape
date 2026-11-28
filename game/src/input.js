// Keyboard and mouse input for Gobble Dash.
//
// Keys: Space / W / ArrowUp jump (press again mid-air to flap),
// S / ArrowDown duck and hide, Shift / D / ArrowRight dash,
// P or Esc pause, M mute, Enter confirm.
// Mouse: click the canvas to jump, right-click to dash, hold the
// on-screen buttons; menu buttons are clicked directly.

export function createInput(canvas, handlers) {
  const state = {
    jumpPressed: false,
    duckHeld: false,
    dashPressed: false,
    pointer: { x: 0, y: 0, down: false },
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === " " || key === "ArrowUp" || key === "w" || key === "W") {
      state.jumpPressed = true;
      handlers.onJumpKey?.();
      event.preventDefault();
    } else if (key === "ArrowDown" || key === "s" || key === "S") {
      state.duckHeld = true;
      event.preventDefault();
    } else if (key === "Shift" || key === "ArrowRight" || key === "d" || key === "D") {
      state.dashPressed = true;
      handlers.onDashKey?.();
    } else if (key === "p" || key === "P" || key === "Escape") {
      handlers.onPauseKey?.();
    } else if (key === "m" || key === "M") {
      handlers.onMuteKey?.();
    } else if (key === "Enter") {
      handlers.onConfirmKey?.();
    }
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key;
    if (key === "ArrowDown" || key === "s" || key === "S") {
      state.duckHeld = false;
    }
  });

  canvas.addEventListener("pointerdown", (event) => {
    const point = canvasPoint(event);
    state.pointer = { ...point, down: true };
    handlers.onPointerDown?.(point, event.button);
  });

  canvas.addEventListener("pointermove", (event) => {
    const point = canvasPoint(event);
    state.pointer.x = point.x;
    state.pointer.y = point.y;
  });

  window.addEventListener("pointerup", () => {
    state.pointer.down = false;
  });

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  return {
    state,
    consumeJump() {
      const was = state.jumpPressed;
      state.jumpPressed = false;
      return was;
    },
    consumeDash() {
      const was = state.dashPressed;
      state.dashPressed = false;
      return was;
    },
  };
}
