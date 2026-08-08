/**
 * todo-panel.js — 待办面板 UI
 * 便签纸风格，支持拖拽、吸附
 */

import { getTodos, addTodo, toggleTodo, deleteTodo, getActiveCount, getTodoCount } from './todo-store.js';

let panelEl = null;
let isOpen = false;
let isAttached = true; // 默认吸附
let onToggleCallback = null;
let onUpdateCallback = null;

/**
 * 初始化待办面板
 * @param {Object} opts
 * @param {Function} opts.onToggle - 面板开关回调 (isOpen)
 * @param {Function} opts.onUpdate - 待办变化回调
 */
export function initTodoPanel(opts) {
  onToggleCallback = opts.onToggle;
  onUpdateCallback = opts.onUpdate;
  panelEl = document.getElementById('todo-panel');

  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'T') {
      e.preventDefault();
      togglePanel();
    }
  });
}

/**
 * 切换面板显示
 */
export function togglePanel() {
  isOpen = !isOpen;
  if (isOpen) {
    renderPanel();
    panelEl.classList.remove('hidden');
  } else {
    panelEl.classList.add('hidden');
  }
  if (onToggleCallback) onToggleCallback(isOpen);
}

/**
 * 关闭面板
 */
export function closePanel() {
  if (!isOpen) return;
  isOpen = false;
  panelEl.classList.add('hidden');
  if (onToggleCallback) onToggleCallback(false);
}

/**
 * 获取面板是否打开
 */
export function isPanelOpen() {
  return isOpen;
}

/**
 * 渲染面板内容
 */
function renderPanel() {
  const todos = getTodos();
  const activeCount = getActiveCount();

  panelEl.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        📋 我的待办 <span class="count">(${activeCount}/${todos.length})</span>
      </div>
      <div class="panel-header-actions">
        <button class="attach-btn ${isAttached ? 'active' : ''}" title="吸附/脱离番茄">📎</button>
        <button class="close-btn" title="关闭">✕</button>
      </div>
    </div>

    <ul class="todo-list">
      ${todos.length === 0 ? `
        <li class="todo-empty">
          <div class="empty-icon">🍅</div>
          <div>还没有待办哦~<br>点击下方添加第一条！</div>
        </li>
      ` : todos.map(renderTodoItem).join('')}
    </ul>

    ${todos.length < 5 ? renderAddForm() : '<div style="padding:12px;text-align:center;color:#999;font-size:13px;">已达上限 (5/5)</div>'}
  `;

  bindPanelEvents();
}

/**
 * 渲染单条待办
 */
function renderTodoItem(todo) {
  const priorityClass = todo.priority;
  const doneClass = todo.done ? 'done' : '';
  const reminderText = todo.reminder ? formatReminder(todo.reminder) : '';
  const repeatText = todo.repeat ? formatRepeat(todo.repeat) : '';

  return `
    <li class="todo-item ${priorityClass} ${doneClass}" data-id="${todo.id}">
      <div class="todo-checkbox" data-action="toggle" data-id="${todo.id}"></div>
      <div class="todo-content">
        <div class="todo-text">${escapeHtml(todo.text)}</div>
        <div class="todo-meta">
          ${reminderText ? `<span class="todo-reminder">⏰ ${reminderText}</span>` : ''}
          ${repeatText ? `<span class="todo-repeat">${repeatText}</span>` : ''}
        </div>
      </div>
      <button class="todo-delete" data-action="delete" data-id="${todo.id}" title="删除">🗑</button>
    </li>
  `;
}

/**
 * 渲染添加表单
 */
function renderAddForm() {
  const now = new Date();
  const dateStr = formatDateLocal(now);

  return `
    <div class="add-todo-form">
      <div class="add-todo-row">
        <input type="text" class="add-todo-input" placeholder="添加待办..." maxlength="100" />
      </div>
      <div class="add-todo-row">
        <div class="priority-selector">
          <button class="priority-btn urgent" data-priority="urgent" title="紧急"></button>
          <button class="priority-btn normal active" data-priority="normal" title="普通"></button>
          <button class="priority-btn low" data-priority="low" title="随便"></button>
        </div>
      </div>
      <div class="reminder-row">
        <input type="datetime-local" class="reminder-input" step="1" value="${dateStr}" />
        <button class="quick-remind-btn" data-quick="30min">30分钟后</button>
        <button class="quick-remind-btn" data-quick="1hour">1小时</button>
        <button class="quick-remind-btn" data-quick="tomorrow9">明早9点</button>
        <button class="quick-remind-btn" data-quick="none">无提醒</button>
      </div>
      <div class="repeat-row">
        <div class="repeat-selector">
          <label>重复：</label>
          <select class="repeat-type">
            <option value="none">不重复</option>
            <option value="daily">每天</option>
            <option value="weekly">每周</option>
            <option value="interval">自定义间隔</option>
          </select>
          <input type="number" class="repeat-interval hidden" placeholder="小时" min="1" max="720" />
          <span class="repeat-interval-label hidden">小时</span>
        </div>
      </div>
      <button class="add-todo-submit">添加待办</button>
    </div>
  `;
}

/**
 * 绑定面板事件
 */
function bindPanelEvents() {
  // 关闭按钮
  panelEl.querySelector('.close-btn')?.addEventListener('click', closePanel);

  // 吸附切换
  panelEl.querySelector('.attach-btn')?.addEventListener('click', () => {
    isAttached = !isAttached;
    panelEl.querySelector('.attach-btn').classList.toggle('active', isAttached);
  });

  // 待办操作（事件委托）
  panelEl.querySelector('.todo-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === 'toggle') {
      toggleTodo(id);
      renderPanel();
      if (onUpdateCallback) onUpdateCallback();
    } else if (action === 'delete') {
      deleteTodo(id);
      renderPanel();
      if (onUpdateCallback) onUpdateCallback();
    }
  });

  // 优先级选择
  panelEl.querySelectorAll('.priority-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      panelEl.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 快捷提醒
  panelEl.querySelectorAll('.quick-remind-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = panelEl.querySelector('.reminder-input');
      const quick = btn.dataset.quick;

      if (quick === 'none') {
        input.value = '';
        return;
      }

      const now = new Date();
      let target;
      switch (quick) {
        case '30min':
          target = new Date(now.getTime() + 30 * 60 * 1000);
          break;
        case '1hour':
          target = new Date(now.getTime() + 60 * 60 * 1000);
          break;
        case 'tomorrow9':
          target = new Date(now);
          target.setDate(target.getDate() + 1);
          target.setHours(9, 0, 0, 0);
          break;
      }
      if (target) input.value = formatDateLocal(target);
    });
  });

  // 重复类型切换
  const repeatType = panelEl.querySelector('.repeat-type');
  const repeatInterval = panelEl.querySelector('.repeat-interval');
  const repeatLabel = panelEl.querySelector('.repeat-interval-label');

  if (repeatType) {
    repeatType.addEventListener('change', () => {
      const show = repeatType.value === 'interval';
      repeatInterval?.classList.toggle('hidden', !show);
      repeatLabel?.classList.toggle('hidden', !show);
    });
  }

  // 添加待办
  panelEl.querySelector('.add-todo-submit')?.addEventListener('click', handleAddTodo);

  // Enter 键添加
  panelEl.querySelector('.add-todo-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAddTodo();
  });
}

/**
 * 处理添加待办
 */
function handleAddTodo() {
  const textInput = panelEl.querySelector('.add-todo-input');
  const priorityBtn = panelEl.querySelector('.priority-btn.active');
  const reminderInput = panelEl.querySelector('.reminder-input');
  const repeatTypeEl = panelEl.querySelector('.repeat-type');
  const repeatIntervalEl = panelEl.querySelector('.repeat-interval');

  const text = textInput?.value?.trim();
  if (!text) {
    textInput?.focus();
    return;
  }

  const priority = priorityBtn?.dataset.priority || 'normal';

  // 解析提醒时间
  let reminder = null;
  if (reminderInput?.value) {
    const date = new Date(reminderInput.value);
    if (!isNaN(date.getTime())) {
      reminder = date.getTime();
    }
  }

  // 解析重复
  let repeat = null;
  if (repeatTypeEl && repeatTypeEl.value !== 'none') {
    if (repeatTypeEl.value === 'interval') {
      const hours = parseInt(repeatIntervalEl?.value) || 1;
      repeat = { type: 'interval', intervalMs: hours * 60 * 60 * 1000 };
    } else {
      repeat = { type: repeatTypeEl.value };
    }
  }

  const result = addTodo({ text, priority, reminder, repeat });
  if (result.success) {
    renderPanel();
    if (onUpdateCallback) onUpdateCallback();
  } else {
    // 简单提示
    alert(result.error);
  }
}

// ===== 工具函数 =====

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatReminder(ts) {
  const date = new Date(ts);
  const now = new Date();
  const diff = ts - now.getTime();

  if (diff <= 0) return '已到期';
  if (diff < 60000) return `${Math.ceil(diff / 1000)}秒后`;
  if (diff < 3600000) return `${Math.ceil(diff / 60000)}分钟后`;
  if (diff < 86400000) return `${Math.ceil(diff / 3600000)}小时后`;

  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function formatRepeat(repeat) {
  switch (repeat.type) {
    case 'daily': return '每天';
    case 'weekly': return '每周';
    case 'interval': return `每${repeat.intervalMs / 3600000}小时`;
    default: return '';
  }
}

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d}T${h}:${min}:${s}`;
}
