/**
 * reminder.js — 提醒调度器
 * 每秒检查一次，到期时触发回调
 */

import { getDueReminders, advanceRepeat, getTodos } from './todo-store.js';

let intervalId = null;
let onReminderCallback = null;

/**
 * 启动提醒调度器
 * @param {Function} callback - (todo) => void，到期时调用
 */
export function startReminder(callback) {
  onReminderCallback = callback;
  stopReminder(); // 避免重复启动
  intervalId = setInterval(checkReminders, 1000);
}

/**
 * 停止调度器
 */
export function stopReminder() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

/**
 * 检查到期提醒
 */
function checkReminders() {
  const dueTodos = getDueReminders();
  for (const todo of dueTodos) {
    // 先暂停该条的提醒（避免重复触发），通过标记 done 或清除 reminder
    // 但这里我们不清除 reminder，而是让回调决定
    if (onReminderCallback) {
      onReminderCallback(todo);
    }

    // 处理重复提醒
    if (todo.repeat) {
      advanceRepeat(todo.id);
    }
  }
}

/**
 * 获取下一次提醒的时间（用于显示）
 * @returns {{ text: string, time: number|null }}
 */
export function getNextReminderInfo() {
  const todos = getTodos().filter(t => !t.done && t.reminder);
  if (todos.length === 0) return { text: '无提醒', time: null };

  const sorted = todos.sort((a, b) => a.reminder - b.reminder);
  const next = sorted[0];
  const diff = next.reminder - Date.now();

  if (diff <= 0) return { text: '已到期', time: next.reminder };
  if (diff < 60000) return { text: `${Math.ceil(diff / 1000)}秒后`, time: next.reminder };
  if (diff < 3600000) return { text: `${Math.ceil(diff / 60000)}分钟后`, time: next.reminder };
  if (diff < 86400000) return { text: `${Math.ceil(diff / 3600000)}小时后`, time: next.reminder };
  return { text: `${Math.ceil(diff / 86400000)}天后`, time: next.reminder };
}
