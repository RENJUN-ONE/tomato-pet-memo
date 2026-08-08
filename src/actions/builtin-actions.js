/**
 * builtin-actions.js — 5 个内置动作定义
 * 每个动作包含：keyframes（WAAPI 格式）、options、triggers
 */

export const BUILTIN_ACTIONS = [
  {
    id: 'sway',
    name: '左右摇摆',
    type: 'builtin',
    description: '像在说"不不不"',
    keyframes: [
      { transform: 'rotate(-10deg)', offset: 0 },
      { transform: 'rotate(10deg)', offset: 0.5 },
      { transform: 'rotate(-10deg)', offset: 1 },
    ],
    options: { duration: 600, iterations: 2, easing: 'ease-in-out' },
    triggers: ['idle', 'click', 'panel-open'],
    icon: '〰️',
  },
  {
    id: 'bounce',
    name: '上下跳动',
    type: 'builtin',
    description: '元气弹跳',
    keyframes: [
      { transform: 'translateY(0)', offset: 0 },
      { transform: 'translateY(-20px)', offset: 0.4 },
      { transform: 'translateY(0)', offset: 0.7 },
      { transform: 'translateY(-8px)', offset: 0.85 },
      { transform: 'translateY(0)', offset: 1 },
    ],
    options: { duration: 500, iterations: 2, easing: 'ease-out' },
    triggers: ['idle', 'complete', 'panel-open'],
    icon: '⬆️',
  },
  {
    id: 'spin',
    name: '旋转一圈',
    type: 'builtin',
    description: '转个圈圈',
    keyframes: [
      { transform: 'rotate(0deg)', offset: 0 },
      { transform: 'rotate(360deg)', offset: 1 },
    ],
    options: { duration: 800, iterations: 1, easing: 'ease-in-out' },
    triggers: ['idle', 'click'],
    icon: '🔄',
  },
  {
    id: 'blink',
    name: '眨眼',
    type: 'builtin',
    description: '眨巴眨巴',
    keyframes: [
      { transform: 'scaleY(1)', offset: 0 },
      { transform: 'scaleY(0.1)', offset: 0.4 },
      { transform: 'scaleY(1)', offset: 0.7 },
      { transform: 'scaleY(0.1)', offset: 0.85 },
      { transform: 'scaleY(1)', offset: 1 },
    ],
    options: { duration: 400, iterations: 1, easing: 'ease-in-out' },
    triggers: ['idle', 'click'],
    icon: '😉',
    targetPart: 'eyes', // 作用于眼睛元素
  },
  {
    id: 'nod',
    name: '点头',
    type: 'builtin',
    description: '表示同意',
    keyframes: [
      { transform: 'rotateX(0deg)', offset: 0 },
      { transform: 'rotateX(20deg)', offset: 0.4 },
      { transform: 'rotateX(0deg)', offset: 0.7 },
      { transform: 'rotateX(15deg)', offset: 0.85 },
      { transform: 'rotateX(0deg)', offset: 1 },
    ],
    options: { duration: 500, iterations: 1, easing: 'ease-in-out' },
    triggers: ['idle', 'complete', 'reminder'],
    icon: '👆',
  },
];

/**
 * 特殊行为动作（由系统触发，不在动作列表中显示）
 */
export const SYSTEM_ACTIONS = {
  celebrate: {
    id: 'celebrate',
    name: '庆祝',
    keyframes: [
      { transform: 'translateY(0) rotate(0deg) scale(1)', offset: 0 },
      { transform: 'translateY(-15px) rotate(-5deg) scale(1.05)', offset: 0.25 },
      { transform: 'translateY(0) rotate(0deg) scale(1)', offset: 0.5 },
      { transform: 'translateY(-10px) rotate(5deg) scale(1.03)', offset: 0.75 },
      { transform: 'translateY(0) rotate(0deg) scale(1)', offset: 1 },
    ],
    options: { duration: 800, iterations: 1, easing: 'ease-in-out' },
  },
  reminderPulse: {
    id: 'reminderPulse',
    name: '提醒脉冲',
    keyframes: [
      { transform: 'scale(1)', offset: 0 },
      { transform: 'scale(1.15)', offset: 0.5 },
      { transform: 'scale(1)', offset: 1 },
    ],
    options: { duration: 600, iterations: 3, easing: 'ease-in-out' },
  },
  happyBounce: {
    id: 'happyBounce',
    name: '开心弹跳',
    keyframes: [
      { transform: 'translateY(0) scale(1)', offset: 0 },
      { transform: 'translateY(-12px) scale(1.03)', offset: 0.3 },
      { transform: 'translateY(0) scale(1)', offset: 0.6 },
      { transform: 'translateY(-6px) scale(1.01)', offset: 0.8 },
      { transform: 'translateY(0) scale(1)', offset: 1 },
    ],
    options: { duration: 400, iterations: 2, easing: 'ease-out' },
  },
};
