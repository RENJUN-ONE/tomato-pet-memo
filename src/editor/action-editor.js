/**
 * action-editor.js — 动作编辑器 UI
 * 可视化编辑自定义动作，支持预览和导入导出
 */

import { BUILTIN_ACTIONS } from '../actions/builtin-actions.js';
import { getCustomActions, addCustomAction, updateCustomAction, deleteCustomAction, exportActions, importActions } from '../actions/action-store.js';
import { playAction } from '../actions/action-engine.js';
import { createMiniTomatoSVG } from '../pet/tomato-svg.js';

let settingsOverlay = null;
let previewContainer = null;

/**
 * 初始化设置面板
 */
export function initSettingsPanel() {
  settingsOverlay = document.getElementById('settings-overlay');

  // 设置按钮
  document.getElementById('settings-btn')?.addEventListener('click', openSettings);

  // ESC 关闭
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsOverlay.classList.contains('hidden')) {
      closeSettings();
    }
    // Ctrl+, 打开设置
    if (e.ctrlKey && e.key === ',') {
      e.preventDefault();
      openSettings();
    }
  });
}

/**
 * 打开设置面板
 */
export function openSettings() {
  settingsOverlay.classList.remove('hidden');
  renderSettings();
}

/**
 * 关闭设置面板
 */
export function closeSettings() {
  settingsOverlay.classList.add('hidden');
}

function renderSettings() {
  settingsOverlay.innerHTML = `
    <div class="settings-panel">
      <div class="settings-header">
        <h2>⚙️ 设置</h2>
        <button class="settings-close">✕</button>
      </div>
      <div class="settings-tabs">
        <button class="settings-tab active" data-tab="basic">基本设置</button>
        <button class="settings-tab" data-tab="actions">动作工坊</button>
        <button class="settings-tab" data-tab="data">数据管理</button>
      </div>
      <div class="settings-content">
        <div class="tab-content active" id="tab-basic"></div>
        <div class="tab-content" id="tab-actions"></div>
        <div class="tab-content" id="tab-data"></div>
      </div>
    </div>
  `;

  // 关闭按钮
  settingsOverlay.querySelector('.settings-close').addEventListener('click', closeSettings);

  // 点击背景关闭
  settingsOverlay.addEventListener('click', (e) => {
    if (e.target === settingsOverlay) closeSettings();
  });

  // 标签页切换
  settingsOverlay.querySelectorAll('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      settingsOverlay.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
      settingsOverlay.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      settingsOverlay.querySelector(`#tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  renderBasicSettings();
  renderActionsTab();
  renderDataTab();
}

// ===== 基本设置 =====
function renderBasicSettings() {
  const el = settingsOverlay.querySelector('#tab-basic');
  const settings = loadSettings();

  el.innerHTML = `
    <div class="setting-group">
      <h3>宠物行为</h3>
      <div class="setting-row">
        <span class="setting-label">空闲动作频率</span>
        <div class="setting-control">
          <input type="range" class="setting-slider" id="idle-freq" min="10" max="120" value="${settings.idleFreq || 30}" />
          <span class="setting-value">${settings.idleFreq || 30}秒</span>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">自动眨眼</span>
        <label class="toggle-switch">
          <input type="checkbox" id="auto-blink" ${settings.autoBlink !== false ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
    <div class="setting-group">
      <h3>提醒</h3>
      <div class="setting-row">
        <span class="setting-label">提醒时放大动画</span>
        <label class="toggle-switch">
          <input type="checkbox" id="reminder-scale" ${settings.reminderScale !== false ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
  `;

  // 事件绑定
  el.querySelector('#idle-freq').addEventListener('input', (e) => {
    const val = e.target.value;
    e.target.nextElementSibling.textContent = val + '秒';
    saveSettings({ idleFreq: parseInt(val) });
  });

  el.querySelector('#auto-blink').addEventListener('change', (e) => {
    saveSettings({ autoBlink: e.target.checked });
  });

  el.querySelector('#reminder-scale').addEventListener('change', (e) => {
    saveSettings({ reminderScale: e.target.checked });
  });
}

// ===== 动作工坊 =====
function renderActionsTab() {
  const el = settingsOverlay.querySelector('#tab-actions');
  const builtin = BUILTIN_ACTIONS;
  const custom = getCustomActions();

  el.innerHTML = `
    <div class="action-list">
      ${builtin.map(a => `
        <div class="action-card builtin" data-id="${a.id}">
          <span class="action-icon">${a.icon || '🎬'}</span>
          <div class="action-info">
            <div class="action-name">${a.name}</div>
            <div class="action-meta">内置 · ${a.description || ''}</div>
          </div>
          <div class="action-actions">
            <button class="action-btn preview-btn" data-action="preview" data-id="${a.id}" title="预览">▶</button>
          </div>
        </div>
      `).join('')}
      ${custom.map(a => `
        <div class="action-card custom" data-id="${a.id}">
          <span class="action-icon">${a.icon || '✨'}</span>
          <div class="action-info">
            <div class="action-name">${a.name}</div>
            <div class="action-meta">自定义 · ${a.description || ''}</div>
          </div>
          <div class="action-actions">
            <button class="action-btn preview-btn" data-action="preview" data-id="${a.id}" title="预览">▶</button>
            <button class="action-btn" data-action="edit" data-id="${a.id}" title="编辑">✏️</button>
            <button class="action-btn" data-action="delete" data-id="${a.id}" title="删除">🗑</button>
          </div>
        </div>
      `).join('')}
    </div>
    <button class="add-action-btn" id="add-action-btn">+ 创建新动作</button>
    <div id="action-editor-area"></div>
    <div style="margin-top: 16px; display: flex; gap: 8px;">
      <button class="btn-secondary" id="export-actions-btn">📤 导出动作</button>
      <button class="btn-secondary" id="import-actions-btn">📥 导入动作</button>
    </div>
    <input type="file" id="import-file-input" accept=".json" style="display:none" />
  `;

  // 事件绑定
  el.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn) {
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'preview') previewAction(id);
      if (action === 'edit') openActionEditor(id);
      if (action === 'delete') {
        if (confirm('确定删除这个动作？')) {
          deleteCustomAction(id);
          renderActionsTab();
        }
      }
    }
  });

  el.querySelector('#add-action-btn')?.addEventListener('click', () => openActionEditor(null));
  el.querySelector('#export-actions-btn')?.addEventListener('click', handleExport);
  el.querySelector('#import-actions-btn')?.addEventListener('click', () => {
    el.querySelector('#import-file-input').click();
  });
  el.querySelector('#import-file-input')?.addEventListener('change', handleImport);
}

function previewAction(actionId) {
  const all = [...BUILTIN_ACTIONS, ...getCustomActions()];
  const action = all.find(a => a.id === actionId);
  if (!action) return;

  // 在预览区域播放
  const area = settingsOverlay.querySelector('.action-preview-area');
  if (!area) {
    // 创建预览区域
    const previewDiv = document.createElement('div');
    previewDiv.className = 'action-preview-area';
    const miniTomato = createMiniTomatoSVG();
    previewDiv.appendChild(miniTomato);
    settingsOverlay.querySelector('#action-editor-area')?.before(previewDiv);
  }

  const previewArea = settingsOverlay.querySelector('.action-preview-area');
  if (previewArea) {
    previewArea.innerHTML = '';
    const miniTomato = createMiniTomatoSVG();
    previewArea.appendChild(miniTomato);
    playAction(previewArea, { ...action, targetPart: null });
  }
}

function openActionEditor(actionId) {
  const area = settingsOverlay.querySelector('#action-editor-area');
  if (!area) return;

  let existing = null;
  if (actionId) {
    existing = getCustomActions().find(a => a.id === actionId);
  }

  const animType = existing?.animType || 'translateY';
  const duration = existing?.options?.duration || 600;
  const iterations = existing?.options?.iterations || 2;
  const distance = existing?.distance || 20;

  area.innerHTML = `
    <div class="action-editor-dialog">
      <h3 style="margin-bottom: 14px; font-size: 15px;">${existing ? '编辑动作' : '创建新动作'}</h3>
      <div class="editor-field">
        <label>动作名称</label>
        <input type="text" id="ae-name" value="${existing?.name || ''}" placeholder="给动作起个名字" />
      </div>
      <div class="editor-field">
        <label>动画类型</label>
        <select id="ae-type">
          <option value="translateY" ${animType === 'translateY' ? 'selected' : ''}>上下移动</option>
          <option value="translateX" ${animType === 'translateX' ? 'selected' : ''}>左右移动</option>
          <option value="rotate" ${animType === 'rotate' ? 'selected' : ''}>旋转</option>
          <option value="scale" ${animType === 'scale' ? 'selected' : ''}>缩放</option>
        </select>
      </div>
      <div class="editor-field">
        <label>幅度/角度</label>
        <input type="number" id="ae-distance" value="${distance}" min="1" max="360" />
      </div>
      <div class="editor-field">
        <label>时长 (ms)</label>
        <input type="number" id="ae-duration" value="${duration}" min="100" max="5000" step="50" />
      </div>
      <div class="editor-field">
        <label>重复次数</label>
        <input type="number" id="ae-iterations" value="${iterations}" min="1" max="20" />
      </div>
      <div class="action-preview-area" id="ae-preview"></div>
      <div class="editor-actions">
        <button class="btn-secondary" id="ae-cancel">取消</button>
        <button class="btn-secondary" id="ae-preview-btn">预览</button>
        <button class="btn-primary" id="ae-save">保存</button>
      </div>
    </div>
  `;

  // 预览
  area.querySelector('#ae-preview-btn').addEventListener('click', () => {
    const action = buildActionFromEditor();
    if (!action) return;
    const previewArea = area.querySelector('#ae-preview');
    previewArea.innerHTML = '';
    const miniTomato = createMiniTomatoSVG();
    previewArea.appendChild(miniTomato);
    playAction(previewArea, { ...action, targetPart: null });
  });

  // 取消
  area.querySelector('#ae-cancel').addEventListener('click', () => {
    area.innerHTML = '';
  });

  // 保存
  area.querySelector('#ae-save').addEventListener('click', () => {
    const action = buildActionFromEditor();
    if (!action) return;

    if (existing) {
      updateCustomAction(existing.id, action);
    } else {
      addCustomAction(action);
    }
    area.innerHTML = '';
    renderActionsTab();
  });

  function buildActionFromEditor() {
    const name = area.querySelector('#ae-name').value.trim();
    const type = area.querySelector('#ae-type').value;
    const distance = parseInt(area.querySelector('#ae-distance').value) || 20;
    const duration = parseInt(area.querySelector('#ae-duration').value) || 600;
    const iterations = parseInt(area.querySelector('#ae-iterations').value) || 2;

    if (!name) {
      alert('请输入动作名称');
      return null;
    }

    const unit = type === 'rotate' ? 'deg' : type === 'scale' ? '' : 'px';
    const from = type === 'scale' ? 1 : 0;
    const to = type === 'scale' ? 1 + distance / 100 : distance;

    const keyframes = [
      { [type === 'scale' ? 'transform' : 'transform']: `${type === 'rotate' ? 'rotate' : type}(${from}${unit})`, offset: 0 },
      { transform: `${type === 'rotate' ? 'rotate' : type}(${type === 'rotate' ? '' : (type === 'scale' ? '' : '-')}${to}${unit})`, offset: 0.5 },
      { transform: `${type === 'rotate' ? 'rotate' : type}(${from}${unit})`, offset: 1 },
    ];

    // 修正 keyframes
    let correctKeyframes;
    if (type === 'rotate') {
      correctKeyframes = [
        { transform: 'rotate(0deg)', offset: 0 },
        { transform: `rotate(${distance}deg)`, offset: 0.5 },
        { transform: 'rotate(0deg)', offset: 1 },
      ];
    } else if (type === 'scale') {
      correctKeyframes = [
        { transform: 'scale(1)', offset: 0 },
        { transform: `scale(${1 + distance / 100})`, offset: 0.5 },
        { transform: 'scale(1)', offset: 1 },
      ];
    } else {
      correctKeyframes = [
        { transform: `${type}(0px)`, offset: 0 },
        { transform: `${type}(${type === 'translateY' ? '-' : ''}${distance}px)`, offset: 0.5 },
        { transform: `${type}(0px)`, offset: 1 },
      ];
    }

    return {
      name,
      animType: type,
      distance,
      keyframes: correctKeyframes,
      options: { duration, iterations, easing: 'ease-in-out' },
      triggers: ['idle', 'click'],
      icon: '✨',
      description: `${type} ${distance}${unit}, ${duration}ms × ${iterations}`,
    };
  }
}

function handleExport() {
  const json = exportActions();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tomato-actions.json';
  a.click();
  URL.revokeObjectURL(url);
}

function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const result = importActions(ev.target.result);
    if (result.success) {
      alert(`成功导入 ${result.count} 个动作`);
      renderActionsTab();
    } else {
      alert('导入失败: ' + result.error);
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // 重置
}

// ===== 数据管理 =====
function renderDataTab() {
  const el = settingsOverlay.querySelector('#tab-data');

  el.innerHTML = `
    <div class="data-actions">
      <button class="data-btn" id="export-all-btn">
        <span class="btn-icon">📦</span>
        <div class="btn-info">
          <h4>导出所有数据</h4>
          <p>备份待办、自定义动作、宠物状态</p>
        </div>
      </button>
      <button class="data-btn" id="import-all-btn">
        <span class="btn-icon">📥</span>
        <div class="btn-info">
          <h4>导入数据</h4>
          <p>从备份文件恢复</p>
        </div>
      </button>
      <button class="data-btn danger" id="clear-all-btn">
        <span class="btn-icon">🗑️</span>
        <div class="btn-info">
          <h4>清空所有数据</h4>
          <p>删除所有待办、动作和设置</p>
        </div>
      </button>
    </div>
    <input type="file" id="import-all-file" accept=".json" style="display:none" />
  `;

  el.querySelector('#export-all-btn').addEventListener('click', () => {
    const data = {
      todos: localStorage.getItem('tomato-todos'),
      actions: localStorage.getItem('tomato-custom-actions'),
      petState: localStorage.getItem('tomato-pet-state'),
      settings: localStorage.getItem('tomato-settings'),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tomato-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  el.querySelector('#import-all-btn').addEventListener('click', () => {
    el.querySelector('#import-all-file').click();
  });

  el.querySelector('#import-all-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.todos) localStorage.setItem('tomato-todos', data.todos);
        if (data.actions) localStorage.setItem('tomato-custom-actions', data.actions);
        if (data.petState) localStorage.setItem('tomato-pet-state', data.petState);
        if (data.settings) localStorage.setItem('tomato-settings', data.settings);
        alert('数据恢复成功！刷新页面生效。');
      } catch {
        alert('文件格式错误');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  el.querySelector('#clear-all-btn').addEventListener('click', () => {
    if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
      localStorage.removeItem('tomato-todos');
      localStorage.removeItem('tomato-custom-actions');
      localStorage.removeItem('tomato-pet-state');
      localStorage.removeItem('tomato-settings');
      alert('数据已清空，刷新页面生效。');
    }
  });
}

// ===== 设置读写 =====
function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem('tomato-settings') || '{}');
  } catch {
    return {};
  }
}

function saveSettings(updates) {
  const current = loadSettings();
  localStorage.setItem('tomato-settings', JSON.stringify({ ...current, ...updates }));
}
