/**
 * pet-controller.js — 拖拽、缩放、位置持久化
 */

const STORAGE_KEY = 'tomato-pet-state';

const DEFAULT_STATE = {
  x: window.innerWidth - 200,
  y: window.innerHeight - 250,
  scale: 1,
};

/**
 * 读取宠物状态
 */
export function loadPetState() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const state = JSON.parse(data);
      // 边界检查：确保在可视区域内
      state.x = Math.min(state.x, window.innerWidth - 60);
      state.y = Math.min(state.y, window.innerHeight - 60);
      state.scale = Math.max(0.5, Math.min(2, state.scale || 1));
      return state;
    }
  } catch {}
  return { ...DEFAULT_STATE };
}

/**
 * 保存宠物状态
 */
export function savePetState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * 初始化拖拽和缩放
 * @param {HTMLElement} container - pet-container 元素
 * @param {Function} onStateChange - 状态变化回调
 * @returns {{ getState: Function, setState: Function, destroy: Function }}
 */
export function initPetController(container, onStateChange) {
  let state = loadPetState();
  let isDragging = false;
  let isResizing = false;
  let hasMoved = false; // 是否实际移动过（区分拖拽和点击）
  let dragStartX, dragStartY, startLeft, startTop;
  let resizeStartX, resizeStartScale;

  // 应用初始状态
  applyState();

  function applyState() {
    container.style.left = state.x + 'px';
    container.style.top = state.y + 'px';
    container.style.transform = `scale(${state.scale})`;
    container.style.transformOrigin = 'center center';
  }

  function clampPosition(x, y) {
    const w = container.offsetWidth * state.scale;
    const h = container.offsetHeight * state.scale;
    return {
      x: Math.max(-w / 2, Math.min(window.innerWidth - w / 2, x)),
      y: Math.max(-h / 2, Math.min(window.innerHeight - h / 2, y)),
    };
  }

  // ===== 拖拽 =====
  function onPointerDown(e) {
    // 如果点击的是缩放手柄，不触发拖拽
    if (e.target.classList.contains('resize-handle')) return;

    isDragging = true;
    hasMoved = false; // 重置
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startLeft = state.x;
    startTop = state.y;
    container.setPointerCapture(e.pointerId);
    container.style.cursor = 'grabbing';
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;

      // 移动超过 5px 才算拖拽
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        hasMoved = true;
      }

      const newPos = clampPosition(startLeft + dx, startTop + dy);
      state.x = newPos.x;
      state.y = newPos.y;
      container.style.left = state.x + 'px';
      container.style.top = state.y + 'px';
    }
    if (isResizing) {
      const dx = e.clientX - resizeStartX;
      const newScale = Math.max(0.5, Math.min(2, resizeStartScale + dx / 100));
      state.scale = Math.round(newScale * 100) / 100;
      container.style.transform = `scale(${state.scale})`;
    }
  }

  function onPointerUp(e) {
    if (isDragging || isResizing) {
      isDragging = false;
      isResizing = false;
      container.style.cursor = 'grab';
      container.releasePointerCapture(e.pointerId);
      savePetState(state);
      if (onStateChange) onStateChange(state);
    }
  }

  // ===== 缩放（手柄拖拽） =====
  function onResizeHandleDown(e) {
    isResizing = true;
    resizeStartX = e.clientX;
    resizeStartScale = state.scale;
    container.setPointerCapture(e.pointerId);
    e.stopPropagation();
    e.preventDefault();
  }

  // ===== 缩放（滚轮） =====
  function onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    const newScale = Math.max(0.5, Math.min(2, state.scale + delta));
    state.scale = Math.round(newScale * 100) / 100;
    container.style.transform = `scale(${state.scale})`;
    savePetState(state);
    if (onStateChange) onStateChange(state);
  }

  // 绑定事件
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointercancel', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: false });

  const resizeHandle = container.querySelector('.resize-handle');
  if (resizeHandle) {
    resizeHandle.addEventListener('pointerdown', onResizeHandleDown);
  }

  return {
    getState: () => ({ ...state }),
    hasMoved: () => hasMoved,
    setState: (newState) => {
      state = { ...state, ...newState };
      applyState();
      savePetState(state);
    },
    destroy: () => {
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      if (resizeHandle) {
        resizeHandle.removeEventListener('pointerdown', onResizeHandleDown);
      }
    },
  };
}
