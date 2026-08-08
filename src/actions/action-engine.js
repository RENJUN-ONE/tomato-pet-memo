/**
 * action-engine.js — 动作执行引擎
 * 使用 Web Animations API 执行动作，返回 Promise
 */

import { getTomatoParts } from '../pet/tomato-svg.js';

let isPlaying = false;
let currentAnimation = null;

/**
 * 执行一个动作
 * @param {HTMLElement} petContainer - 番茄容器元素
 * @param {Object} action - 动作定义 { keyframes, options, targetPart? }
 * @returns {Promise<void>} 动画结束时 resolve
 */
export function playAction(petContainer, action) {
  if (isPlaying) return Promise.resolve();

  return new Promise((resolve) => {
    isPlaying = true;

    let target = petContainer;
    const svg = petContainer.querySelector('.tomato-svg');

    // 如果指定了目标部位，在 SVG 内部查找
    if (action.targetPart && svg) {
      const parts = getTomatoParts(svg);
      target = parts[action.targetPart] || petContainer;
    }

    // 合并默认选项
    const options = {
      fill: 'forwards',
      ...action.options,
    };

    try {
      const anim = target.animate(action.keyframes, options);
      currentAnimation = anim;

      anim.onfinish = () => {
        isPlaying = false;
        currentAnimation = null;
        anim.cancel();
        resolve();
      };

      anim.oncancel = () => {
        isPlaying = false;
        currentAnimation = null;
        resolve();
      };
    } catch (e) {
      console.warn('动画执行失败:', e);
      isPlaying = false;
      currentAnimation = null;
      resolve();
    }
  });
}

/**
 * 停止当前动画
 */
export function stopCurrentAction() {
  if (currentAnimation) {
    currentAnimation.cancel();
  }
}

/**
 * 检查是否有动画正在播放
 */
export function isActionPlaying() {
  return isPlaying;
}

/**
 * 随机选择一个动作执行
 * @param {HTMLElement} petContainer
 * @param {Array} actions - 可用动作列表
 * @param {string} trigger - 触发类型
 */
export async function playRandomAction(petContainer, actions, trigger = 'idle') {
  const eligible = actions.filter(a => a.triggers && a.triggers.includes(trigger));
  if (eligible.length === 0) return;

  const action = eligible[Math.floor(Math.random() * eligible.length)];
  await playAction(petContainer, action);
}

/**
 * 播放指定 ID 的动作
 * @param {HTMLElement} petContainer
 * @param {Array} actions - 所有可用动作
 * @param {string} actionId
 */
export async function playActionById(petContainer, actions, actionId) {
  const action = actions.find(a => a.id === actionId);
  if (!action) return;
  await playAction(petContainer, action);
}
