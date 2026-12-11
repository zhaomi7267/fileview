/*
 * Copyright 2025 BaseMetas
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// 是否是手机
const isPhoneFun = (): boolean => {
  // 强制使用 PC 端样式，移动端不做特殊处理
  // 原始判断逻辑保留在下方注释中，需要恢复时取消注释
  return false;

  // // 优先使用 CSS 像素（逻辑分辨率）
  // const width =
  //   window.innerWidth || document.documentElement.clientWidth || screen.width;
  // const height =
  //   window.innerHeight ||
  //   document.documentElement.clientHeight ||
  //   screen.height;
  // const minSide = Math.min(width, height);

  // // 手机逻辑宽度通常 < 768px
  // if (minSide >= 768) return false;

  // // 触摸点判断（保留）
  // if (navigator.maxTouchPoints <= 0) return false;

  // // 排除桌面设备（更精确）
  // const ua = navigator.userAgent.toLowerCase();
  // const isDesktop =
  //   /windows|macintosh|linux/.test(ua) &&
  //   !/mobile|android|iphone|ipad/.test(ua);
  // if (isDesktop) return false;

  // return true;
};

// 是否是 Pad（iPad + Android Pad + Huawei MatePad）
const isPadFun = (): boolean => {
  // 强制使用 PC 端样式，Pad 不做特殊处理
  return false;
};

// 是否支持触摸
const isTouchSupportedFun = () => {
  return navigator.maxTouchPoints > 0;
};

// 检查是否为移动端（手机和pad都是移动端）
const isMobileFun = () => {
  return isPhoneFun() || isPadFun();
};

/**
 * 获取 Chrome 浏览器版本号
 * @returns Chrome 版本号，如果不是 Chrome 则返回 -1
 */
const getChromeVersion = (): number => {
  const ua = navigator.userAgent;

  // 检查是否是 Chrome 浏览器（排除 Edge、Opera 等 Chromium 内核浏览器）
  // Chrome UA 示例: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.107 Safari/537.36
  const chromeMatch = ua.match(/Chrome\/(\d+)/);

  if (chromeMatch) {
    // 排除 Edge (Edg/)
    if (ua.includes('Edg/')) return -1;
    // 排除 Opera (OPR/)
    if (ua.includes('OPR/')) return -1;
    // 排除 Brave (Brave/)
    if (ua.includes('Brave/')) return -1;

    return parseInt(chromeMatch[1], 10);
  }

  return -1;
};

/**
 * 检查是否支持动态导入 ES 模块
 * 某些浏览器（如小米浏览器）可能不支持通过 import() 加载 ES 模块
 * @returns true 如果支持动态导入 ES 模块
 */
const supportsDynamicImport = (): boolean => {
  try {
    // 检测是否支持动态 import()
    // 使用 new Function 避免语法错误导致脚本中断
    new Function('return import("data:text/javascript,export default 1")')();
    return true;
  } catch {
    return false;
  }
};

/**
 * 检查是否支持 PDF.js v5
 *
 * 只保留特性检测，不再设置 Chrome 版本号硬门槛：
 * - 动态 import ES 模块（Chrome 63+）
 * - 私有类字段语法 #x（Chrome 74+）
 * - Promise.try / Promise.withResolvers / ReadableStream 异步迭代 /
 *   ArrayBuffer.transferToFixedLength / Uint8Array.prototype.toHex 等
 *   运行时 API 已通过 polyfill 注入 pdf.js / pdf.worker.js
 * - 正则 /v 标志（Chrome 112+）已通过源码改写为 /u 等价形式
 * - ES Module Worker（Chrome 80+）加载失败时会 fallback 到 v2，不会崩
 *
 * 为什么去掉 Chrome >= 92 硬门槛？
 * 钉钉等 App 内嵌的 WebView Chrome 内核版本通常低于系统 Chrome
 * （很多在 Chrome 70~90 之间），但这些版本仍然满足 PDF.js v5 的
 * 真实能力需求。之前的硬门槛把这些设备全部推给 v2，导致
 * v2 对未嵌入中文字体（SimSun/KaiTi/SimHei）的 fallback 失效，
 * 文字全部消失。
 *
 * @returns true 如果支持 PDF.js v5
 */
const supportsPdfV5 = (): boolean => {
  // 1. 动态 import ES 模块是加载 PDF.js v5 的必要条件
  if (!supportsDynamicImport()) {
    return false;
  }

  // 2. 私有类字段语法是 PDF.js v5 代码本身的硬依赖
  try {
    new Function('class A { #x = 1; get x() { return this.#x; } }');
  } catch {
    return false;
  }

  // 通过上述特性检测 = 可以跑 v5
  // 不再设置 Chrome 版本号硬门槛（钉钉等内嵌 WebView Chrome 内核 < 92 也应该走 v5）
  return true;
};

export const isMobile = isMobileFun();
export const isPhone = isPhoneFun();
export const isPad = isPadFun();
export const isTouchSupported = isTouchSupportedFun();
export const chromeVersion = getChromeVersion();
export const pdfV5Supported = supportsPdfV5();
