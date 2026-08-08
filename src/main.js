/**
 * main.js — 小番茄助手入口
 * 初始化所有模块，连接番茄行为与待办系统
 */

import './style/global.css';
import './style/pet.css';
import './style/todo-panel.css';
import './style/action-editor.css';

import { createTomatoSVG } from './pet/tomato-svg.js';
import { initPetController } from './pet/pet-controller.js';
import { setExpression, startAutoBlink, blinkOnce } from './pet/expression.js';
import { BUILTIN_ACTIONS, SYSTEM_ACTIONS } from './actions/builtin-actions.js';
import { playAction, playRandomAction, playActionById, stopCurrentAction, isActionPlaying } from './actions/action-engine.js';
import { getCustomActions } from './actions/action-store.js';
import { initTodoPanel, togglePanel, closePanel, isPanelOpen } from './todo/todo-panel.js';
import { getTodos, getActiveCount, toggleTodo } from './todo/todo-store.js';
import { startReminder, stopReminder } from './todo/reminder.js';
import { initSettingsPanel, openSettings } from './editor/action-editor.js';

// ===== 状态 =====
let petContainer = null;
let petSvg = null;
let petController = null;
let idleTimerId = null;
let stopBlink = null;
let reminderBubbleEl = null;
let currentReminderTodoId = null;

// ===== 初始化 =====
function init() {
  createPet();
  initTodoPanel({
    onToggle: handlePanelToggle,
    onUpdate: handleTodoUpdate,
  });
  initSettingsPanel();
  startReminder(handleReminder);
  startIdleLoop();
  updatePetBehavior();

  // 初始打招呼
  setTimeout(() => {
    setExpression(petSvg, 'happy');
    setTimeout(() => setExpression(petSvg, 'normal'), 2000);
  }, 500);
}

// ===== 创建番茄 =====
function createPet() {
  // 创建容器
  petContainer = document.createElement('div');
  petContainer.className = 'pet-container';
  petContainer.id = 'pet-container';

  // 创建 SVG
  petSvg = createTomatoSVG();
  petContainer.appendChild(petSvg);

  // 缩放手柄
  const resizeHandle = document.createElement('div');
  resizeHandle.className = 'resize-handle';
  petContainer.appendChild(resizeHandle);

  // 挂载到页面
  document.getElementById('app').appendChild(petContainer);

  // 初始化拖拽和缩放
  petController = initPetController(petContainer, (state) => {
    // 位置变化时可以同步面板位置（如果吸附）
  });

  // 点击互动
  petContainer.addEventListener('click', (e) => {
    // 避免拖拽误触
    if (e.target.classList.contains('resize-handle')) return;

    // 如果刚刚拖拽过，不触发点击
    if (petController.hasMoved()) return;

    if (isActionPlaying()) return;

    // 打开/关闭面板
    togglePanel();
  });

  // 启动自动眨眼
  const settings = loadSettings();
  if (settings.autoBlink !== false) {
    stopBlink = startAutoBlink(petSvg);
  }
}

// ===== 面板开关回调 =====
function handlePanelToggle(isOpen) {
  if (isOpen) {
    // 面板打开：开心动作
    setExpression(petSvg, 'happy');
    playAction(petContainer, SYSTEM_ACTIONS.happyBounce).then(() => {
      if (!isPanelOpen()) {
        setExpression(petSvg, 'normal');
      }
    });
  } else {
    // 面板关闭：点头动作
    const all = getAllActions();
    playActionById(petContainer, all, 'nod').then(() => {
      setExpression(petSvg, 'normal');
    });
  }
}

// ===== 待办变化回调 =====
function handleTodoUpdate() {
  updatePetBehavior();
}

// ===== 提醒回调 =====
function handleReminder(todo) {
  currentReminderTodoId = todo.id;
  showReminderBubble(todo);

  // 提醒动画
  setExpression(petSvg, 'happy');
  playAction(petContainer, SYSTEM_ACTIONS.reminderPulse);

  // 如果有指定的提醒动作
  if (todo.reminderActionId) {
    const all = getAllActions();
    playActionById(petContainer, all, todo.reminderActionId);
  }
}

// ===== 提醒气泡 =====
function showReminderBubble(todo) {
  reminderBubbleEl = document.getElementById('reminder-bubble');
  if (!reminderBubbleEl) return;

  const priorityLabel = {
    urgent: '🔴 紧急',
    normal: '🟠 普通',
    low: '⚪ 随便',
  }[todo.priority] || '普通';

  reminderBubbleEl.innerHTML = `
    <div class="bubble-title">⏰ 提醒时间到！</div>
    <div class="bubble-text">${priorityLabel}：${escapeHtml(todo.text)}</div>
    <div class="bubble-actions">
      <button class="bubble-btn snooze" data-action="snooze">稍后</button>
      <button class="bubble-btn done" data-action="done">完成</button>
    </div>
  `;

  // 定位到番茄上方
  const petRect = petContainer.getBoundingClientRect();
  const scale = petController.getState().scale;
  reminderBubbleEl.style.left = (petRect.left + petRect.width / 2 - 140) + 'px';
  reminderBubbleEl.style.top = (petRect.top - 10) + 'px';
  reminderBubbleEl.style.transform = 'translateY(-100%)';
  reminderBubbleEl.classList.remove('hidden');

  // 事件绑定
  reminderBubbleEl.querySelector('[data-action="done"]').addEventListener('click', () => {
    if (currentReminderTodoId) {
      toggleTodo(currentReminderTodoId);
      hideReminderBubble();
      // 庆祝动作
      setExpression(petSvg, 'happy');
      playAction(petContainer, SYSTEM_ACTIONS.celebrate).then(() => {
        setExpression(petSvg, 'normal');
      });
      updatePetBehavior();
    }
  });

  reminderBubbleEl.querySelector('[data-action="snooze"]').addEventListener('click', () => {
    hideReminderBubble();
    setExpression(petSvg, 'normal');
  });
}

function hideReminderBubble() {
  reminderBubbleEl = document.getElementById('reminder-bubble');
  if (reminderBubbleEl) {
    reminderBubbleEl.classList.add('hidden');
  }
  currentReminderTodoId = null;
}

// ===== idle 调度 =====
function startIdleLoop() {
  scheduleNextIdle();
}

function scheduleNextIdle() {
  if (idleTimerId) clearTimeout(idleTimerId);
  const settings = loadSettings();
  const freq = (settings.idleFreq || 30) * 1000;
  idleTimerId = setTimeout(doIdleAction, freq);
}

async function doIdleAction() {
  if (isPanelOpen() || isActionPlaying()) {
    scheduleNextIdle();
    return;
  }

  const all = getAllActions();
  await playRandomAction(petContainer, all, 'idle');
  scheduleNextIdle();
}

// ===== 宠物行为更新 =====
function updatePetBehavior() {
  const todos = getTodos();
  const activeCount = todos.filter(t => !t.done).length;
  const hasOverdue = todos.some(t => !t.done && t.reminder && t.reminder < Date.now() - 86400000);

  if (hasOverdue) {
    // 长期未完成 → 枯萎
    petContainer.classList.add('wilting');
    setExpression(petSvg, 'wilting');
  } else if (activeCount > 0) {
    // 有待办 → 正常但偶尔眨眼
    petContainer.classList.remove('wilting');
    setExpression(petSvg, 'normal');
  } else {
    // 无待办 → 开心
    petContainer.classList.remove('wilting');
    setExpression(petSvg, 'happy');
    setTimeout(() => setExpression(petSvg, 'normal'), 3000);
  }
}

// ===== 工具函数 =====
function getAllActions() {
  return [...BUILTIN_ACTIONS, ...getCustomActions()];
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem('tomato-settings') || '{}');
  } catch {
    return {};
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', init);
