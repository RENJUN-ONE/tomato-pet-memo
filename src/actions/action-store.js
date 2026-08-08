/**
 * action-store.js — 自定义动作的 CRUD + localStorage
 */

const STORAGE_KEY = 'tomato-custom-actions';

/**
 * 获取所有自定义动作
 * @returns {Array}
 */
export function getCustomActions() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * 保存所有自定义动作
 * @param {Array} actions
 */
function saveCustomActions(actions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actions));
}

/**
 * 添加自定义动作
 * @param {Object} action - { name, type, keyframes, options, triggers, icon }
 * @returns {Object} 添加后的动作（含 id）
 */
export function addCustomAction(action) {
  const actions = getCustomActions();
  const newAction = {
    ...action,
    id: 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    type: 'custom',
    createdAt: Date.now(),
  };
  actions.push(newAction);
  saveCustomActions(actions);
  return newAction;
}

/**
 * 更新自定义动作
 * @param {string} id
 * @param {Object} updates
 * @returns {Object|null}
 */
export function updateCustomAction(id, updates) {
  const actions = getCustomActions();
  const idx = actions.findIndex(a => a.id === id);
  if (idx === -1) return null;
  actions[idx] = { ...actions[idx], ...updates };
  saveCustomActions(actions);
  return actions[idx];
}

/**
 * 删除自定义动作
 * @param {string} id
 * @returns {boolean}
 */
export function deleteCustomAction(id) {
  const actions = getCustomActions();
  const idx = actions.findIndex(a => a.id === id);
  if (idx === -1) return false;
  actions.splice(idx, 1);
  saveCustomActions(actions);
  return true;
}

/**
 * 导出所有自定义动作为 JSON 字符串
 * @returns {string}
 */
export function exportActions() {
  return JSON.stringify(getCustomActions(), null, 2);
}

/**
 * 导入自定义动作（合并或替换）
 * @param {string} jsonStr
 * @param {boolean} replace - true 替换，false 合并
 * @returns {{ success: boolean, count: number, error?: string }}
 */
export function importActions(jsonStr, replace = false) {
  try {
    const imported = JSON.parse(jsonStr);
    if (!Array.isArray(imported)) {
      return { success: false, count: 0, error: '格式错误：需要数组' };
    }

    // 校验每个动作的基本结构
    for (const action of imported) {
      if (!action.name || !action.keyframes || !action.options) {
        return { success: false, count: 0, error: '动作缺少必要字段 (name/keyframes/options)' };
      }
    }

    if (replace) {
      saveCustomActions(imported);
    } else {
      const existing = getCustomActions();
      // 给导入的动作分配新 ID 避免冲突
      const newActions = imported.map(a => ({
        ...a,
        id: 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        type: 'custom',
      }));
      saveCustomActions([...existing, ...newActions]);
    }

    return { success: true, count: imported.length };
  } catch (e) {
    return { success: false, count: 0, error: 'JSON 解析失败: ' + e.message };
  }
}
