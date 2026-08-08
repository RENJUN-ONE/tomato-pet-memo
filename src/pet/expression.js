/**
 * expression.js — 微表情控制
 * 控制眼睛、嘴巴等部位的变化
 */

import { getTomatoParts } from './tomato-svg.js';

/**
 * 设置表情
 * @param {SVGElement} svgEl - 番茄 SVG 元素
 * @param {'happy'|'normal'|'sad'|'sleepy'|'wilting'} expression
 */
export function setExpression(svgEl, expression) {
  const parts = getTomatoParts(svgEl);
  if (!parts.mouth) return;

  // 重置所有状态
  svgEl.classList.remove('tomato-face-happy', 'tomato-face-sad');

  const mouthPath = parts.mouth.querySelector('.mouth-path');
  const eyebrows = parts.eyebrows;

  switch (expression) {
    case 'happy':
      // 弯弯的眼睛用 CSS 缩放模拟
      if (parts.eyes) {
        parts.eyes.style.transform = 'scaleY(0.7)';
        parts.eyes.style.transformOrigin = 'center 68px';
      }
      if (mouthPath) {
        mouthPath.setAttribute('d', 'M 48 82 Q 60 96 72 82');
      }
      if (eyebrows) {
        eyebrows.style.transform = 'translateY(-3px)';
      }
      break;

    case 'sad':
      if (parts.eyes) {
        parts.eyes.style.transform = 'scaleY(1)';
        parts.eyes.style.transformOrigin = 'center 68px';
      }
      if (mouthPath) {
        mouthPath.setAttribute('d', 'M 48 90 Q 60 80 72 90');
      }
      if (eyebrows) {
        eyebrows.style.transform = 'translateY(2px) rotate(5deg)';
      }
      break;

    case 'sleepy':
      if (parts.eyes) {
        parts.eyes.style.transform = 'scaleY(0.4)';
        parts.eyes.style.transformOrigin = 'center 68px';
      }
      if (mouthPath) {
        mouthPath.setAttribute('d', 'M 52 86 Q 60 88 68 86');
      }
      if (eyebrows) {
        eyebrows.style.transform = 'translateY(2px)';
      }
      break;

    case 'wilting':
      if (parts.eyes) {
        parts.eyes.style.transform = 'scaleY(0.5)';
        parts.eyes.style.transformOrigin = 'center 68px';
      }
      if (mouthPath) {
        mouthPath.setAttribute('d', 'M 48 90 Q 60 82 72 90');
      }
      if (eyebrows) {
        eyebrows.style.transform = 'translateY(3px)';
      }
      break;

    case 'normal':
    default:
      if (parts.eyes) {
        parts.eyes.style.transform = '';
      }
      if (mouthPath) {
        mouthPath.setAttribute('d', 'M 50 85 Q 60 92 70 85');
      }
      if (eyebrows) {
        eyebrows.style.transform = '';
      }
      break;
  }
}

/**
 * 眨眼（快速闭合再睁开）
 * @param {SVGElement} svgEl
 */
export function blinkOnce(svgEl) {
  const parts = getTomatoParts(svgEl);
  if (!parts.eyes) return;

  const anim = parts.eyes.animate([
    { transform: 'scaleY(1)' },
    { transform: 'scaleY(0.1)' },
    { transform: 'scaleY(1)' },
  ], { duration: 200, easing: 'ease-in-out' });

  return anim.finished;
}

/**
 * 启动自动眨眼（每 3-6 秒随机一次）
 * @param {SVGElement} svgEl
 * @returns {Function} 停止函数
 */
export function startAutoBlink(svgEl) {
  let timerId = null;

  function scheduleNext() {
    const delay = 3000 + Math.random() * 3000;
    timerId = setTimeout(() => {
      blinkOnce(svgEl).finally(scheduleNext);
    }, delay);
  }

  scheduleNext();

  return () => {
    if (timerId) clearTimeout(timerId);
  };
}
