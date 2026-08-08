/**
 * tomato-svg.js — 生成可爱卡通风番茄 SVG
 * 包含：红色渐变身体、绿色叶子、大眼睛(带高光)、粉色腮红、小嘴巴
 * 每个可动画部位有 data-part 属性供 JS 选择
 */

export function createTomatoSVG() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 120 140');
  svg.classList.add('tomato-svg');
  svg.innerHTML = `
    <defs>
      <!-- 身体渐变 -->
      <radialGradient id="bodyGrad" cx="45%" cy="40%" r="55%">
        <stop offset="0%" stop-color="#ff6b6b"/>
        <stop offset="70%" stop-color="#e74c3c"/>
        <stop offset="100%" stop-color="#c0392b"/>
      </radialGradient>
      <!-- 叶子渐变 -->
      <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2ecc71"/>
        <stop offset="100%" stop-color="#27ae60"/>
      </linearGradient>
      <!-- 腮红 -->
      <radialGradient id="blushGrad">
        <stop offset="0%" stop-color="#ff9ff3" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#ff9ff3" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- 叶子 -->
    <g data-part="leaf">
      <ellipse cx="48" cy="18" rx="14" ry="8" fill="url(#leafGrad)" transform="rotate(-30, 48, 18)"/>
      <ellipse cx="72" cy="18" rx="14" ry="8" fill="url(#leafGrad)" transform="rotate(30, 72, 18)"/>
      <rect x="57" y="10" width="6" height="20" rx="3" fill="#27ae60"/>
    </g>

    <!-- 身体 -->
    <g data-part="body">
      <ellipse cx="60" cy="78" rx="48" ry="50" fill="url(#bodyGrad)"/>
      <!-- 身体高光 -->
      <ellipse cx="45" cy="55" rx="18" ry="12" fill="white" opacity="0.15" transform="rotate(-20, 45, 55)"/>
    </g>

    <!-- 腮红 -->
    <g data-part="blush">
      <circle cx="30" cy="78" r="12" fill="url(#blushGrad)"/>
      <circle cx="90" cy="78" r="12" fill="url(#blushGrad)"/>
    </g>

    <!-- 眼睛 -->
    <g data-part="eyes">
      <!-- 左眼 -->
      <g data-part="left-eye">
        <ellipse cx="44" cy="68" rx="8" ry="10" fill="white"/>
        <ellipse cx="44" cy="68" rx="5" ry="7" fill="#2c3e50" class="eye-iris"/>
        <circle cx="42" cy="65" r="2.5" fill="white" class="eye-sparkle"/>
        <circle cx="47" cy="71" r="1.2" fill="white" opacity="0.6"/>
      </g>
      <!-- 右眼 -->
      <g data-part="right-eye">
        <ellipse cx="76" cy="68" rx="8" ry="10" fill="white"/>
        <ellipse cx="76" cy="68" rx="5" ry="7" fill="#2c3e50" class="eye-iris"/>
        <circle cx="74" cy="65" r="2.5" fill="white" class="eye-sparkle"/>
        <circle cx="79" cy="71" r="1.2" fill="white" opacity="0.6"/>
      </g>
    </g>

    <!-- 眉毛（开心时弯弯，普通时平） -->
    <g data-part="eyebrows" opacity="0.7">
      <path d="M 36 58 Q 44 54 52 58" stroke="#c0392b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M 68 58 Q 76 54 84 58" stroke="#c0392b" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>

    <!-- 嘴巴 -->
    <g data-part="mouth">
      <path d="M 50 85 Q 60 92 70 85" stroke="#d35400" stroke-width="2.5" fill="none" stroke-linecap="round" class="mouth-path"/>
    </g>
  `;

  return svg;
}

/**
 * 创建小号番茄（用于预览）
 */
export function createMiniTomatoSVG() {
  const svg = createTomatoSVG();
  svg.classList.remove('tomato-svg');
  svg.classList.add('preview-tomato');
  return svg;
}

/**
 * 获取 SVG 内部可动画元素
 */
export function getTomatoParts(svgEl) {
  return {
    leaf: svgEl.querySelector('[data-part="leaf"]'),
    body: svgEl.querySelector('[data-part="body"]'),
    blush: svgEl.querySelector('[data-part="blush"]'),
    eyes: svgEl.querySelector('[data-part="eyes"]'),
    leftEye: svgEl.querySelector('[data-part="left-eye"]'),
    rightEye: svgEl.querySelector('[data-part="right-eye"]'),
    eyebrows: svgEl.querySelector('[data-part="eyebrows"]'),
    mouth: svgEl.querySelector('[data-part="mouth"]'),
    irisLeft: svgEl.querySelector('[data-part="left-eye"] .eye-iris'),
    irisRight: svgEl.querySelector('[data-part="right-eye"] .eye-iris'),
  };
}
