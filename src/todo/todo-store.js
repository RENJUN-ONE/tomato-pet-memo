/**
 * todo-store.js — 待办数据层
 * 最多 5 条，支持优先级、提醒时间、重复提醒
 */

const STORAGE_KEY = 'tomato-todos';
const MAX_TODOS = 5;

/**
 * @typedef {Object} Todo
 * @property {string} id
 * @property {string} text
 * @property {'urgent'|'normal'|'low'} priority
 * @property {number|null} reminder - 时间戳 (ms)，null 表示无提醒
 * @property {null|{type: 'daily'|'weekly'|'interval', intervalMs?: number}} repeat
 * @property {boolean} done
 * @property {number} createdAt
 */

/**
 * 获取所有待办
 * @returns {Todo[]}
 */
export function getTodos() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * 保存所有待办
 * @param {Todo[]} todos
 */
function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

/**
 * 获取待办数量
 */
export function getTodoCount() {
  return getTodos().length;
}

/**
 * 获取未完成数量
 */
export function getActiveCount() {
  return getTodos().filter(t => !t.done).length;
}

/**
 * 添加待办
 * @param {Object} todo - { text, priority, reminder, repeat }
 * @returns {{ success: boolean, todo?: Todo, error?: string }}
 */
export function addTodo({ text, priority = 'normal', reminder = null, repeat = null }) {
  const todos = getTodos();
  if (todos.length >= MAX_TODOS) {
    return { success: false, error: `最多同时存 ${MAX_TODOS} 条待办` };
  }
  if (!text || !text.trim()) {
    return { success: false, error: '待办内容不能为空' };
  }

  const newTodo = {
    id: 'todo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    text: text.trim(),
    priority,
    reminder,
    repeat,
    done: false,
    createdAt: Date.now(),
  };

  todos.push(newTodo);
  saveTodos(todos);
  return { success: true, todo: newTodo };
}

/**
 * 切换待办完成状态
 * @param {string} id
 * @returns {Todo|null}
 */
export function toggleTodo(id) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (!todo) return null;

  todo.done = !todo.done;
  saveTodos(todos);
  return todo;
}

/**
 * 删除待办
 * @param {string} id
 * @returns {boolean}
 */
export function deleteTodo(id) {
  const todos = getTodos();
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return false;
  todos.splice(idx, 1);
  saveTodos(todos);
  return true;
}

/**
 * 更新待办
 * @param {string} id
 * @param {Object} updates
 * @returns {Todo|null}
 */
export function updateTodo(id, updates) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (!todo) return null;
  Object.assign(todo, updates);
  saveTodos(todos);
  return todo;
}

/**
 * 获取所有到期的提醒
 * @returns {Todo[]}
 */
export function getDueReminders() {
  const now = Date.now();
  return getTodos().filter(t => !t.done && t.reminder && t.reminder <= now);
}

/**
 * 处理重复提醒：触发后计算下一次时间
 * @param {string} todoId
 */
export function advanceRepeat(todoId) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === todoId);
  if (!todo || !todo.repeat || !todo.reminder) return;

  const { type, intervalMs } = todo.repeat;
  let next = todo.reminder;

  switch (type) {
    case 'daily':
      next += 24 * 60 * 60 * 1000;
      break;
    case 'weekly':
      next += 7 * 24 * 60 * 60 * 1000;
      break;
    case 'interval':
      next += intervalMs || 60 * 60 * 1000; // 默认 1 小时
      break;
  }

  todo.reminder = next;
  saveTodos(todos);
}
