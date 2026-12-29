export function createInputController(targetElement, { onPauseToggle, logicalWidth = 900 } = {}) {
  const input = {
    left: false,
    right: false,
    pointerActive: false,
    pointerX: null,
  };

  function handleKeyDown(event) {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      input.left = true;
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      input.right = true;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (typeof onPauseToggle === 'function') {
        onPauseToggle();
      }
    }
  }

  function handleKeyUp(event) {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      input.left = false;
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      input.right = false;
    }
  }

  function updatePointer(event) {
    if (!targetElement) return;
    const rect = targetElement.getBoundingClientRect();
    if (rect.width <= 0) return;
    input.pointerX = ((event.clientX - rect.left) / rect.width) * logicalWidth;
  }

  function handlePointerDown(event) {
    input.pointerActive = true;
    updatePointer(event);
  }

  function handlePointerMove(event) {
    if (!input.pointerActive) return;
    updatePointer(event);
  }

  function handlePointerUp() {
    input.pointerActive = false;
    input.pointerX = null;
  }

  function init() {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    if (targetElement) {
      targetElement.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    }
  }

  function reset() {
    input.left = false;
    input.right = false;
    input.pointerActive = false;
    input.pointerX = null;
  }

  function cleanup() {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    if (targetElement) {
      targetElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    }
    reset();
  }

  return {
    state: input,
    init,
    reset,
    cleanup,
  };
}
