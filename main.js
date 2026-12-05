/**
 * 로지텍 M590 Silent 랜딩 페이지 바닐라 자바스크립트
 * GitHub Pages 및 정적 브라우저 환경 완벽 호환
 */

// Global App State
const state = {
  currentTab: 'main',
  theme: 'light',
  isDrawerOpen: false,
  activeChannel: 1,
  activeAngle: 'top',
  viewerMode: '2d',
  isModelInitialized: false,
  targetButton: 'b4',
  b4Mapping: 'forward',
  b5Mapping: 'back',
  smartTriggerButton: 'side_b4',
  smartTriggerKeys: [],
  smartActionsSequence: [
    { type: 'mapping', id: 'copy_paste', label: '복사 / 붙여넣기' },
    { type: 'key', key: 'Enter', label: 'Enter' },
  ],
  smartPickMode: false,
};

// Available Button Mapping Options (14종)
const mappingLibrary = [
  { id: 'forward', name: '앞으로 가기 (기본값)', desc: '웹 브라우저 및 탐색기 다음 페이지로 이동' },
  { id: 'back', name: '뒤로 가기 (기본값)', desc: '웹 브라우저 및 탐색기 이전 페이지로 이동' },
  { id: 'copy_paste', name: '복사 / 붙여넣기', desc: '원클릭 클립보드 복사 및 즉시 붙여넣기' },
  { id: 'zoom', name: '화면 확대 / 축소', desc: '문서 또는 웹 브라우저 디스플레이 줌' },
  { id: 'volume', name: '볼륨 음소거 / 조절', desc: '미디어 음소거 토글 및 시스템 볼륨 조절' },
  { id: 'calc', name: '계산기 실행', desc: '시스템 기본 계산기 앱 즉시 실행' },
  { id: 'redo', name: '다시 실행 (Redo)', desc: '취소했던 직전 작업 다시 실행' },
  { id: 'new_tab', name: '새 브라우저 탭 열기', desc: '새 인터넷 브라우저 탭 생성' },
  { id: 'screenshot', name: '화면 캡처 도구', desc: '영역 캡처 도구 호출 및 클립보드 복사' },
  { id: 'emoji', name: '이모티콘 팝업', desc: '이모지 및 특수기호 입력창 호출' },
  { id: 'lock', name: '시스템 화면 잠금', desc: '외출 시 컴퓨터 즉시 보안 잠금' },
  { id: 'lang_switch', name: '입력 언어 전환', desc: '한/영 및 다국어 입력 언어 전환' },
  { id: 'open_folder', name: '지정 폴더 열기', desc: '자주 사용하는 업무 폴더 바로 열기' },
  { id: 'media_play', name: '미디어 재생/일시정지', desc: '음악 및 비디오 플레이어 원클릭 제어' },
];

const BASE_URL = import.meta.env.BASE_URL;

function initApp() {
  initTheme();
  initNavigation();
  initDrawer();
  initImageErrorHandlers();
  initMainInteractions();
  initFeaturesInteractions();
  init360Viewer();
  fetchBrandContent();
  initCredits();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/**
 * 테마 초기화 및 라이트/다크 모드 전환 (Button_T)
 */
let themeTransitionTimer = null;

function initTheme() {
  const themeBtn = document.getElementById('Button_T');
  const savedTheme = localStorage.getItem('logi_theme') || 'light';
  applyTheme(savedTheme, false);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextTheme = state.theme === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme, true);
    });
  }
}

function applyTheme(theme, animate = false) {
  state.theme = theme;

  if (animate) {
    if (themeTransitionTimer) {
      clearTimeout(themeTransitionTimer);
    }
    document.body.classList.add('theme-transitioning');
    // Ensure initial computed styles are committed before flipping theme classes
    void document.body.offsetWidth;
    themeTransitionTimer = setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
      themeTransitionTimer = null;
    }, 620);
  }

  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    document.body.classList.add('dark', 'dark-mode');
  } else {
    document.documentElement.classList.remove('dark');
    document.body.classList.remove('dark', 'dark-mode');
  }
  localStorage.setItem('logi_theme', theme);

  const themeBtn = document.getElementById('Button_T');
  if (themeBtn) {
    themeBtn.textContent = theme === 'light' ? '다크 모드' : '라이트 모드';
  }
}

/**
 * 탭 네비게이션 제어 (Button_1, Button_2, Button_3)
 */
function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const tabTarget = btn.getAttribute('data-tab');
      if (tabTarget) switchTab(tabTarget);
    });
  });

  // Footer navigation mirrors
  document.querySelectorAll('[data-nav-target]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.getAttribute('data-nav-target');
      if (target) {
        switchTab(target);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

function switchTab(tabName) {
  state.currentTab = tabName;

  // Update nav buttons
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    if (btn.getAttribute('data-tab') === tabName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update tab views
  document.querySelectorAll('.tab-view').forEach((view) => {
    if (view.id === `tab-${tabName}`) {
      view.classList.add('active');
    } else {
      view.classList.remove('active');
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 상단 스펙 & 안내 팝업 서랍 (Cubic Bezier 1s Animation)
 */
function initDrawer() {
  const drawer = document.getElementById('top-drawer');
  const toggleBtn = document.getElementById('drawer-toggle-btn');
  const closeBtn = document.getElementById('drawer-close-btn');

  function toggleDrawer() {
    state.isDrawerOpen = !state.isDrawerOpen;
    if (drawer) {
      if (state.isDrawerOpen) {
        drawer.classList.add('open');
        if (toggleBtn) toggleBtn.textContent = '서랍 닫기 ✕';
      } else {
        drawer.classList.remove('open');
        if (toggleBtn) toggleBtn.textContent = '상단 사양 서랍 ▼';
      }
    }
  }

  if (toggleBtn) toggleBtn.addEventListener('click', toggleDrawer);
  if (closeBtn) closeBtn.addEventListener('click', toggleDrawer);
}

/**
 * 이미지 로드 에러 처리 커스텀 핸들러 (Themed Fallback Box)
 * 만약 이미지 경로가 손상되었거나 브라우저에서 로드되지 않을 경우 스타일링된 박스로 대체
 */
function initImageErrorHandlers() {
  const images = document.querySelectorAll('img[data-fallback]');
  images.forEach((img) => {
    img.addEventListener('error', () => {
      handleImageError(img);
    });
  });
}

function handleImageError(img) {
  const title = img.getAttribute('alt') || '이미지 에셋';
  const src = img.getAttribute('src') || '';

  const fallbackBox = document.createElement('div');
  fallbackBox.className = 'themed-image-fallback';

  const iconEl = document.createElement('div');
  iconEl.className = 'fallback-icon';
  iconEl.textContent = '🖱️';

  const titleEl = document.createElement('div');
  titleEl.className = 'fallback-title';
  titleEl.textContent = title;

  const pathEl = document.createElement('div');
  pathEl.className = 'fallback-path';
  pathEl.textContent = src;

  fallbackBox.append(iconEl, titleEl, pathEl);

  if (img.parentElement) {
    img.style.display = 'none';
    img.parentElement.appendChild(fallbackBox);
  }
}

/**
 * 메인 페이지 인터랙션 (Easy-Switch 채널 토글)
 */
function initMainInteractions() {
  // Easy-Switch channel toggle
  const channelBtn = document.getElementById('main-channel-switcher');
  const channelText = document.getElementById('main-channel-text');
  const heroImage = document.getElementById('main-hero-image');

  if (channelBtn) {
    channelBtn.addEventListener('click', () => {
      state.activeChannel = state.activeChannel === 1 ? 2 : 1;
      if (channelText) {
        channelText.textContent = `연결 채널: PC ${state.activeChannel}`;
      }
      if (heroImage) {
        heroImage.src =
          state.activeChannel === 1
            ? `${BASE_URL}assets/images/m-top-1.webp`
            : `${BASE_URL}assets/images/m-top-2.webp`;
        heroImage.alt = `로지텍 M590 Silent 마우스 정면 상단 뷰 (연결 채널 ${state.activeChannel})`;
      }
    });
  }
}

/**
 * 360° 뷰어 모드 전환 (2D 이미지 버전 / 3D 모델링 버전) 및 Lazy Loading
 */
let modelViewerScriptPromise = null;

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

function loadModelViewerScript() {
  if (customElements.get('model-viewer')) {
    return Promise.resolve();
  }
  if (modelViewerScriptPromise) {
    return modelViewerScriptPromise;
  }

  modelViewerScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      customElements.whenDefined('model-viewer').then(resolve).catch(reject);
    };
    script.onerror = () => {
      modelViewerScriptPromise = null;
      reject(new Error('Failed to load model-viewer script'));
    };
    document.head.appendChild(script);
  });

  return modelViewerScriptPromise;
}

function init360Viewer() {
  const modeBtns = document.querySelectorAll('.viewer-mode-btn');
  const panel2d = document.getElementById('viewer-2d-panel');
  const model3dPanel = document.getElementById('viewer-3d-panel');
  const loadingState = document.getElementById('model-loading-state');
  const errorState = document.getElementById('model-error-state');
  const mountEl = document.getElementById('model-viewer-mount');

  function showModelError() {
    if (loadingState) loadingState.hidden = true;
    if (mountEl) mountEl.hidden = true;
    if (errorState) errorState.hidden = false;
  }

  function initModelViewerLazy() {
    if (state.isModelInitialized) return;
    state.isModelInitialized = true;

    if (loadingState) loadingState.hidden = false;
    if (errorState) errorState.hidden = true;
    if (mountEl) mountEl.hidden = false;

    if (!hasWebGLSupport()) {
      showModelError();
      return;
    }

    loadModelViewerScript()
      .then(() => {
        if (!mountEl) {
          showModelError();
          return;
        }

        const viewer = document.createElement('model-viewer');
        viewer.id = 'm590-model-viewer';
        viewer.setAttribute('src', `${BASE_URL}assets/models/m590.glb`);
        viewer.setAttribute('alt', '로지텍 M590 Silent 3D 모델');
        viewer.setAttribute('camera-controls', '');
        viewer.setAttribute('auto-rotate', '');
        viewer.setAttribute('shadow-intensity', '1');
        viewer.setAttribute('touch-action', 'pan-y');
        viewer.setAttribute('interaction-prompt', 'auto');
        viewer.setAttribute('min-camera-orbit', 'auto auto 65%');
        viewer.setAttribute('max-camera-orbit', 'auto auto 180%');

        viewer.addEventListener('load', () => {
          if (loadingState) loadingState.hidden = true;
        });

        viewer.addEventListener('error', () => {
          showModelError();
        });

        mountEl.appendChild(viewer);
      })
      .catch(() => {
        showModelError();
      });
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-viewer-mode') || '2d';
      state.viewerMode = mode;

      modeBtns.forEach((b) => {
        const isActive = b.getAttribute('data-viewer-mode') === mode;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      if (mode === '3d') {
        if (panel2d) panel2d.hidden = true;
        if (model3dPanel) model3dPanel.hidden = false;
        initModelViewerLazy();
      } else {
        if (model3dPanel) model3dPanel.hidden = true;
        if (panel2d) panel2d.hidden = false;
      }
    });
  });
}

/**
 * 기능 소개 페이지 인터랙션 (하드웨어 앵글, 맵핑, 스마트 액션)
 */
function initFeaturesInteractions() {
  const angleImage = document.getElementById('hardware-angle-image');
  const angleBtns = document.querySelectorAll('.angle-btn');

  // Angle switcher (상단 뷰, 측면 뷰, 하단 뷰)
  angleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      angleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const angle = btn.getAttribute('data-angle');
      state.activeAngle = angle;

      if (angleImage) {
        if (angle === 'top') {
          angleImage.src = `${BASE_URL}assets/images/m-top-1.webp`;
          angleImage.alt = '로지텍 M590 상단 뷰';
        } else if (angle === 'side') {
          angleImage.src = `${BASE_URL}assets/images/m-left-side.webp`;
          angleImage.alt = '로지텍 M590 측면 뷰';
        } else if (angle === 'bottom') {
          angleImage.src = `${BASE_URL}assets/images/m-bottom.webp`;
          angleImage.alt = '로지텍 M590 하단 뷰';
        }
      }
    });
  });

  // Feature Select Buttons (선택 토글 및 연동된 앵글 전환)
  const featureBtns = document.querySelectorAll('.feature-select-btn');
  featureBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasActive = btn.classList.contains('active');
      featureBtns.forEach((b) => b.classList.remove('active'));

      if (!wasActive) {
        btn.classList.add('active');
        const featureId = btn.getAttribute('data-feature');
        if (featureId === 'sideButtons') {
          triggerAngle('side');
        } else if (featureId === 'powerSwitch' || featureId === 'unifying') {
          triggerAngle('bottom');
        } else {
          triggerAngle('top');
        }
      }
    });
  });

  function triggerAngle(angleName) {
    const targetBtn = document.querySelector(`.angle-btn[data-angle="${angleName}"]`);
    if (targetBtn) targetBtn.click();
  }

  // Populate Custom Button Mapping Library Chips & Setup Controls
  const libraryContainer = document.getElementById('mapping-library-grid');
  const b4Select = document.getElementById('b4-select');
  const b5Select = document.getElementById('b5-select');
  const customMappingInput = document.getElementById('customMappingInput');
  const previewArea = document.getElementById('previewArea');
  const targetBtns = document.querySelectorAll('.target-btn');
  const targetNameEl = document.getElementById('mapping-target-name');

  // Target Button (Button 4 / Button 5) Toggle Listeners
  targetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      targetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target') || 'b4';
      state.targetButton = targetId;

      if (targetNameEl) {
        targetNameEl.textContent = targetId === 'b4' ? 'Button 4 (상단)' : 'Button 5 (하단)';
      }

      // Sync customMappingInput and previewArea with current target's mapping
      const currentSelectedVal = targetId === 'b4' 
        ? (b4Select ? b4Select.value : state.b4Mapping)
        : (b5Select ? b5Select.value : state.b5Mapping);
      const activeItem = mappingLibrary.find((m) => m.id === currentSelectedVal);
      if (activeItem) {
        if (customMappingInput) customMappingInput.value = activeItem.name;
        if (previewArea) previewArea.textContent = activeItem.desc;
        highlightActiveChip(activeItem.id);
      }
    });
  });

  // Central mapping selection function called when any mapping option button is clicked
  function applyMappingOption(item) {
    if (!item) return;
    const optionText = item.name;

    // Dynamically update customMappingInput and previewArea as required
    if (customMappingInput) {
      customMappingInput.value = optionText;
    }
    if (previewArea) {
      previewArea.textContent = item.desc || optionText;
    }

    // Apply to active target button (Button 4 or Button 5)
    if (state.targetButton === 'b4') {
      state.b4Mapping = item.id;
      if (b4Select) b4Select.value = item.id;
    } else {
      state.b5Mapping = item.id;
      if (b5Select) b5Select.value = item.id;
    }

    highlightActiveChip(item.id);
    updateMappingDisplay();
  }

  function highlightActiveChip(activeId) {
    document.querySelectorAll('.mapping-item-chip').forEach((chip) => {
      if (chip.getAttribute('data-id') === activeId) {
        chip.classList.add('selected');
      } else {
        chip.classList.remove('selected');
      }
    });
  }

  // Populate 14 available mapping option buttons
  if (libraryContainer) {
    libraryContainer.replaceChildren();
    mappingLibrary.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'mapping-item-chip';
      chip.setAttribute('data-id', item.id);

      const nameEl = document.createElement('strong');
      nameEl.textContent = item.name;

      const descEl = document.createElement('div');
      descEl.className = 'chip-desc';
      descEl.textContent = item.desc;

      chip.append(nameEl, descEl);

      // Click event listener: either add to Smart Actions when pick mode is ON, or assign to target mouse button
      chip.addEventListener('click', () => {
        if (state.smartPickMode && typeof window.__addSmartActionMapping === 'function') {
          window.__addSmartActionMapping(item);
          return;
        }
        applyMappingOption(item);
      });
      libraryContainer.appendChild(chip);
    });
  }

  // Recommended Quick Option Buttons (e.g. Copy/Paste, Calculator, Screen Capture)
  const quickOptionBtns = document.querySelectorAll('.quick-option-btn');
  quickOptionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mappingId = btn.getAttribute('data-mapping-id');
      const foundItem = mappingLibrary.find((m) => m.id === mappingId);
      if (foundItem) {
        applyMappingOption(foundItem);
      }
    });
  });

  // Dropdown change listeners
  if (b4Select) {
    b4Select.addEventListener('change', () => {
      const item = mappingLibrary.find((m) => m.id === b4Select.value);
      state.b4Mapping = b4Select.value;
      if (item && state.targetButton === 'b4') {
        if (customMappingInput) customMappingInput.value = item.name;
        if (previewArea) previewArea.textContent = item.desc || item.name;
        highlightActiveChip(item.id);
      }
      updateMappingDisplay();
    });
  }

  if (b5Select) {
    b5Select.addEventListener('change', () => {
      const item = mappingLibrary.find((m) => m.id === b5Select.value);
      state.b5Mapping = b5Select.value;
      if (item && state.targetButton === 'b5') {
        if (customMappingInput) customMappingInput.value = item.name;
        if (previewArea) previewArea.textContent = item.desc || item.name;
        highlightActiveChip(item.id);
      }
      updateMappingDisplay();
    });
  }

  function updateMappingDisplay() {
    const b4Val = b4Select ? b4Select.value : 'forward';
    const b5Val = b5Select ? b5Select.value : 'back';
    const b4Badge = document.getElementById('b4-badge');
    const b5Badge = document.getElementById('b5-badge');
    const addB4Btn = document.getElementById('sa-add-b4-btn');
    const addB5Btn = document.getElementById('sa-add-b5-btn');

    const b4Item = mappingLibrary.find((m) => m.id === b4Val);
    const b5Item = mappingLibrary.find((m) => m.id === b5Val);

    if (b4Badge && b4Item) b4Badge.textContent = b4Item.name.split(' ')[0];
    if (b5Badge && b5Item) b5Badge.textContent = b5Item.name.split(' ')[0];
    if (addB4Btn && b4Item) addB4Btn.textContent = `B4: ${b4Item.name.replace(' (기본값)', '')}`;
    if (addB5Btn && b5Item) addB5Btn.textContent = `B5: ${b5Item.name.replace(' (기본값)', '')}`;
  }

  // Initial highlight & Smart Actions Builder setup
  highlightActiveChip('forward');
  initSmartActionsBuilder(libraryContainer);
  updateMappingDisplay();
}

/**
 * 키보드 입력을 읽기 쉬운 키캡 라벨로 정규화
 */
function normalizeKeyLabel(event) {
  const key = event.key;
  if (!key || key === 'Unidentified' || key === 'Process' || key === 'Dead') {
    return null;
  }

  const specialMap = {
    Control: 'Ctrl',
    Shift: 'Shift',
    Alt: 'Alt',
    Meta: 'Win/Cmd',
    ' ': 'Space',
    Spacebar: 'Space',
    Enter: 'Enter',
    Tab: 'Tab',
    Backspace: 'Backspace',
    Delete: 'Del',
    Insert: 'Ins',
    Home: 'Home',
    End: 'End',
    PageUp: 'PgUp',
    PageDown: 'PgDn',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    CapsLock: 'CapsLock',
    ContextMenu: 'Menu',
  };

  if (specialMap[key]) return specialMap[key];
  if (/^F\d{1,2}$/i.test(key)) return key.toUpperCase();
  if (key.length === 1) return key.toUpperCase();
  return key.slice(0, 12);
}

/**
 * Smart Actions 커스텀 트리거 & 4단계 순차 동작 빌더
 */
function initSmartActionsBuilder(libraryContainer) {
  const MAX_TRIGGER_KEYS = 3;
  const MAX_ACTIONS = 4;

  const mouseButtonLabels = {
    left: '마우스 좌클릭',
    right: '마우스 우클릭',
    wheel: '휠 클릭',
    tilt_left: '휠 좌측 틸트',
    tilt_right: '휠 우측 틸트',
    side_b4: '좌측 상단 (B4)',
    side_b5: '좌측 하단 (B5)',
  };

  const mouseBtns = document.querySelectorAll('.sa-mouse-btn');
  const mouseClearBtn = document.getElementById('sa-mouse-clear-btn');
  const triggerKeyDisplay = document.getElementById('sa-trigger-key-display');
  const triggerKeyCount = document.getElementById('sa-trigger-key-count');
  const triggerKeyRecordBtn = document.getElementById('sa-trigger-key-record-btn');
  const triggerKeyClearBtn = document.getElementById('sa-trigger-key-clear-btn');
  const triggerKeyHint = document.getElementById('sa-trigger-key-hint');
  const triggerSummary = document.getElementById('sa-trigger-summary');

  const actionCountEl = document.getElementById('sa-action-count');
  const sequenceList = document.getElementById('sa-sequence-list');
  const sequenceClearBtn = document.getElementById('sa-sequence-clear-btn');
  const mappingSelect = document.getElementById('sa-mapping-select');
  const addMappingBtn = document.getElementById('sa-add-mapping-btn');
  const addB4Btn = document.getElementById('sa-add-b4-btn');
  const addB5Btn = document.getElementById('sa-add-b5-btn');
  const pickToggleBtn = document.getElementById('sa-library-pick-toggle');
  const pickBanner = document.getElementById('sa-library-pick-banner');

  const singleKeyRecordBtn = document.getElementById('sa-single-key-record-btn');
  const addKeyBtn = document.getElementById('sa-add-key-btn');

  const runSmartBtn = document.getElementById('run-smart-action-btn');
  const smartFeedback = document.getElementById('smart-action-feedback');

  if (!sequenceList || !triggerSummary) return;

  let recordingMode = null; // 'trigger' | 'single' | null
  let pendingTriggerKeys = [];
  let pendingSingleKey = null;
  let simulationTimers = [];
  let isSimulating = false;
  let feedbackTimer = null;

  // Populate 14 official mapping functions into STEP 2 dropdown
  if (mappingSelect) {
    mappingSelect.replaceChildren();
    mappingLibrary.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = item.name;
      mappingSelect.appendChild(opt);
    });
  }

  function showFeedback(message, isError = false, duration = 3200) {
    if (!smartFeedback) return;
    if (feedbackTimer) {
      clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    smartFeedback.hidden = false;
    smartFeedback.classList.toggle('is-error', isError);
    smartFeedback.textContent = message;
    if (duration > 0) {
      feedbackTimer = setTimeout(() => {
        smartFeedback.hidden = true;
      }, duration);
    }
  }

  function stopSimulation() {
    simulationTimers.forEach((id) => clearTimeout(id));
    simulationTimers = [];
    isSimulating = false;
    if (runSmartBtn) {
      runSmartBtn.disabled = false;
      runSmartBtn.textContent = '스마트 액션 시뮬레이션 테스트 실행 ⚡';
    }
    sequenceList.querySelectorAll('.sa-seq-item').forEach((el) => {
      el.classList.remove('is-running', 'is-done');
    });
  }

  function setRecordingMode(mode) {
    recordingMode = mode;

    // Trigger key recorder UI
    const isTriggerRec = mode === 'trigger';
    if (triggerKeyRecordBtn) {
      triggerKeyRecordBtn.classList.toggle('is-recording', isTriggerRec);
      triggerKeyRecordBtn.textContent = isTriggerRec ? '입력 완료 (클릭하여 저장)' : '트리거 키 설정';
    }
    if (triggerKeyDisplay) {
      triggerKeyDisplay.classList.toggle('is-recording', isTriggerRec);
    }
    if (triggerKeyHint) {
      triggerKeyHint.textContent = isTriggerRec
        ? `키를 눌러 조합하세요 (${pendingTriggerKeys.length} / ${MAX_TRIGGER_KEYS}). 3개 입력 시 자동 저장 · ESC 취소`
        : '버튼을 누른 뒤 키보드에서 최대 3개의 키를 순서대로 입력하세요. (ESC 취소)';
    }

    // Single key recorder UI
    const isSingleRec = mode === 'single';
    if (singleKeyRecordBtn) {
      singleKeyRecordBtn.classList.toggle('is-recording', isSingleRec);
      renderSingleKeyButton();
    }
  }

  function renderSingleKeyButton() {
    if (!singleKeyRecordBtn) return;
    singleKeyRecordBtn.replaceChildren();

    if (recordingMode === 'single') {
      singleKeyRecordBtn.textContent = '키 1개를 누르세요... (ESC 취소)';
      return;
    }

    if (pendingSingleKey) {
      const prefix = document.createElement('span');
      prefix.textContent = '입력됨:';
      const kbd = document.createElement('kbd');
      kbd.className = 'sa-kbd';
      kbd.textContent = pendingSingleKey;
      singleKeyRecordBtn.append(prefix, kbd);
    } else {
      singleKeyRecordBtn.textContent = '키 1개 입력하기';
    }
  }

  function renderTriggerKeys(keys = state.smartTriggerKeys) {
    if (!triggerKeyDisplay) return;
    triggerKeyDisplay.replaceChildren();

    if (triggerKeyCount) {
      triggerKeyCount.textContent = `(${keys.length} / ${MAX_TRIGGER_KEYS})`;
    }

    if (keys.length === 0) {
      const placeholder = document.createElement('span');
      placeholder.className = 'sa-key-placeholder';
      placeholder.textContent =
        recordingMode === 'trigger'
          ? '키보드 입력 대기 중... (최대 3개)'
          : '지정된 트리거 키 없음';
      triggerKeyDisplay.appendChild(placeholder);
      return;
    }

    keys.forEach((k, idx) => {
      if (idx > 0) {
        const plus = document.createElement('span');
        plus.className = 'sa-key-plus';
        plus.textContent = '+';
        triggerKeyDisplay.appendChild(plus);
      }
      const kbd = document.createElement('kbd');
      kbd.className = 'sa-kbd';
      kbd.textContent = k;
      triggerKeyDisplay.appendChild(kbd);
    });
  }

  function getTriggerSummaryText() {
    const parts = [];
    if (state.smartTriggerKeys.length > 0) {
      parts.push(state.smartTriggerKeys.join(' + '));
    }
    if (state.smartTriggerButton && mouseButtonLabels[state.smartTriggerButton]) {
      parts.push(mouseButtonLabels[state.smartTriggerButton]);
    }
    return parts.join(' + ');
  }

  function renderMouseButtons() {
    mouseBtns.forEach((btn) => {
      const id = btn.getAttribute('data-mouse-btn');
      const isActive = id === state.smartTriggerButton;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function renderTriggerSummary() {
    const text = getTriggerSummaryText();
    triggerSummary.textContent = text || '트리거를 1개 이상 지정하세요';
  }

  function updatePickModeUI() {
    const isFull = state.smartActionsSequence.length >= MAX_ACTIONS;
    if (isFull && state.smartPickMode) {
      state.smartPickMode = false;
    }
    if (pickToggleBtn) {
      pickToggleBtn.classList.toggle('active', state.smartPickMode);
      pickToggleBtn.setAttribute('aria-pressed', state.smartPickMode ? 'true' : 'false');
      pickToggleBtn.textContent = state.smartPickMode
        ? '담기 모드 종료 ✓'
        : '위 라이브러리 클릭으로 담기';
    }
    if (pickBanner) {
      pickBanner.hidden = !state.smartPickMode;
      if (state.smartPickMode) {
        pickBanner.textContent = `Smart Actions 담기 모드 ON (${state.smartActionsSequence.length}/${MAX_ACTIONS})`;
      }
    }
    if (libraryContainer) {
      libraryContainer.classList.toggle('is-sa-picking', state.smartPickMode);
    }
  }

  function renderSequence() {
    const list = state.smartActionsSequence;
    const isFull = list.length >= MAX_ACTIONS;

    if (actionCountEl) {
      actionCountEl.textContent = `${list.length} / ${MAX_ACTIONS}`;
    }

    sequenceList.replaceChildren();

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'sa-empty-state';
      empty.textContent = '추가된 동작이 없습니다. 아래에서 최대 4개의 동작을 추가하세요.';
      sequenceList.appendChild(empty);
    } else {
      list.forEach((action, index) => {
        const row = document.createElement('div');
        row.className = 'sa-seq-item';
        row.setAttribute('data-seq-index', String(index));

        const main = document.createElement('div');
        main.className = 'sa-seq-main';

        const badge = document.createElement('span');
        badge.className = 'sa-seq-index';
        badge.textContent = String(index + 1);

        const info = document.createElement('div');
        info.className = 'sa-seq-info';

        const typeEl = document.createElement('span');
        typeEl.className = 'sa-seq-type';
        typeEl.textContent = action.type === 'key' ? '단일 키 입력' : '공식 커스텀 맵핑';

        const labelEl = document.createElement('span');
        labelEl.className = 'sa-seq-label';
        if (action.type === 'key') {
          const kbd = document.createElement('kbd');
          kbd.className = 'sa-kbd';
          kbd.textContent = action.key;
          labelEl.append(kbd, document.createTextNode(' 키 누르기'));
        } else {
          labelEl.textContent = action.label;
        }

        info.append(typeEl, labelEl);
        main.append(badge, info);

        const controls = document.createElement('div');
        controls.className = 'sa-seq-controls';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'sa-icon-btn';
        upBtn.textContent = '↑';
        upBtn.title = '위로 이동';
        upBtn.setAttribute('aria-label', `${index + 1}번 동작 위로 이동`);
        upBtn.disabled = index === 0;
        upBtn.addEventListener('click', () => {
          stopSimulation();
          const tmp = state.smartActionsSequence[index - 1];
          state.smartActionsSequence[index - 1] = state.smartActionsSequence[index];
          state.smartActionsSequence[index] = tmp;
          renderSequence();
        });

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'sa-icon-btn';
        downBtn.textContent = '↓';
        downBtn.title = '아래로 이동';
        downBtn.setAttribute('aria-label', `${index + 1}번 동작 아래로 이동`);
        downBtn.disabled = index === list.length - 1;
        downBtn.addEventListener('click', () => {
          stopSimulation();
          const tmp = state.smartActionsSequence[index + 1];
          state.smartActionsSequence[index + 1] = state.smartActionsSequence[index];
          state.smartActionsSequence[index] = tmp;
          renderSequence();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'sa-icon-btn danger';
        delBtn.textContent = '✕';
        delBtn.title = '삭제';
        delBtn.setAttribute('aria-label', `${index + 1}번 동작 삭제`);
        delBtn.addEventListener('click', () => {
          stopSimulation();
          state.smartActionsSequence.splice(index, 1);
          renderSequence();
        });

        controls.append(upBtn, downBtn, delBtn);
        row.append(main, controls);
        sequenceList.appendChild(row);
      });
    }

    if (addMappingBtn) addMappingBtn.disabled = isFull;
    if (addB4Btn) addB4Btn.disabled = isFull;
    if (addB5Btn) addB5Btn.disabled = isFull;
    if (addKeyBtn) addKeyBtn.disabled = isFull || !pendingSingleKey;
    if (singleKeyRecordBtn) singleKeyRecordBtn.disabled = isFull && recordingMode !== 'single';
    if (pickToggleBtn) pickToggleBtn.disabled = isFull && !state.smartPickMode;

    updatePickModeUI();
  }

  function addMappingAction(item) {
    if (!item) return;
    if (state.smartActionsSequence.length >= MAX_ACTIONS) {
      showFeedback('최대 4개의 동작까지만 추가할 수 있습니다.', true, 2400);
      return;
    }
    stopSimulation();
    const cleanLabel = item.name.replace(' (기본값)', '');
    state.smartActionsSequence.push({
      type: 'mapping',
      id: item.id,
      label: cleanLabel,
    });
    renderSequence();
    showFeedback(
      `"${cleanLabel}" 동작이 추가되었습니다. (${state.smartActionsSequence.length}/${MAX_ACTIONS})`,
      false,
      2000
    );
  }

  // Expose helper for upper Custom Mapping library click-to-add mode
  window.__addSmartActionMapping = addMappingAction;

  // Mouse button trigger click handlers
  mouseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mouse-btn');
      state.smartTriggerButton = state.smartTriggerButton === id ? null : id;
      renderMouseButtons();
      renderTriggerSummary();
    });
  });

  if (mouseClearBtn) {
    mouseClearBtn.addEventListener('click', () => {
      state.smartTriggerButton = null;
      renderMouseButtons();
      renderTriggerSummary();
    });
  }

  // Trigger keyboard combo recording (up to 3 keys)
  if (triggerKeyRecordBtn) {
    triggerKeyRecordBtn.addEventListener('click', () => {
      if (recordingMode === 'trigger') {
        if (pendingTriggerKeys.length > 0) {
          state.smartTriggerKeys = [...pendingTriggerKeys];
        }
        setRecordingMode(null);
        renderTriggerKeys();
        renderTriggerSummary();
        return;
      }
      pendingTriggerKeys = [];
      setRecordingMode('trigger');
      renderTriggerKeys([]);
    });
  }

  if (triggerKeyClearBtn) {
    triggerKeyClearBtn.addEventListener('click', () => {
      pendingTriggerKeys = [];
      state.smartTriggerKeys = [];
      if (recordingMode === 'trigger') {
        setRecordingMode(null);
      }
      renderTriggerKeys();
      renderTriggerSummary();
    });
  }

  // Single key input action recording (1 key)
  if (singleKeyRecordBtn) {
    singleKeyRecordBtn.addEventListener('click', () => {
      if (recordingMode === 'single') {
        setRecordingMode(null);
        renderSequence();
        return;
      }
      setRecordingMode('single');
    });
  }

  if (addKeyBtn) {
    addKeyBtn.addEventListener('click', () => {
      if (!pendingSingleKey) return;
      if (state.smartActionsSequence.length >= MAX_ACTIONS) {
        showFeedback('최대 4개의 동작까지만 추가할 수 있습니다.', true, 2400);
        return;
      }
      stopSimulation();
      const captured = pendingSingleKey;
      state.smartActionsSequence.push({
        type: 'key',
        key: captured,
        label: `${captured} 키`,
      });
      pendingSingleKey = null;
      renderSingleKeyButton();
      renderSequence();
      showFeedback(
        `[${captured}] 키 입력 액션이 추가되었습니다. (${state.smartActionsSequence.length}/${MAX_ACTIONS})`,
        false,
        2000
      );
    });
  }

  // Global keydown handler active only while recording
  window.addEventListener('keydown', (e) => {
    if (!recordingMode) return;
    e.preventDefault();
    e.stopPropagation();

    if (e.key === 'Escape') {
      pendingTriggerKeys = [];
      setRecordingMode(null);
      renderTriggerKeys();
      renderSingleKeyButton();
      renderSequence();
      return;
    }

    if (e.repeat) return;
    const label = normalizeKeyLabel(e);
    if (!label) return;

    if (recordingMode === 'trigger') {
      if (pendingTriggerKeys.includes(label)) return;
      pendingTriggerKeys.push(label);
      renderTriggerKeys(pendingTriggerKeys);
      if (triggerKeyHint) {
        triggerKeyHint.textContent = `키를 눌러 조합하세요 (${pendingTriggerKeys.length} / ${MAX_TRIGGER_KEYS}). 3개 입력 시 자동 저장 · ESC 취소`;
      }
      if (pendingTriggerKeys.length >= MAX_TRIGGER_KEYS) {
        state.smartTriggerKeys = [...pendingTriggerKeys];
        setRecordingMode(null);
        renderTriggerKeys();
        renderTriggerSummary();
      }
    } else if (recordingMode === 'single') {
      pendingSingleKey = label;
      setRecordingMode(null);
      renderSingleKeyButton();
      renderSequence();
    }
  });

  // Add official mapping button
  if (addMappingBtn && mappingSelect) {
    addMappingBtn.addEventListener('click', () => {
      const item = mappingLibrary.find((m) => m.id === mappingSelect.value);
      addMappingAction(item);
    });
  }

  // Quick add currently mapped B4 / B5 buttons
  if (addB4Btn) {
    addB4Btn.addEventListener('click', () => {
      const b4Select = document.getElementById('b4-select');
      const id = b4Select ? b4Select.value : state.b4Mapping;
      const item = mappingLibrary.find((m) => m.id === id);
      addMappingAction(item);
    });
  }

  if (addB5Btn) {
    addB5Btn.addEventListener('click', () => {
      const b5Select = document.getElementById('b5-select');
      const id = b5Select ? b5Select.value : state.b5Mapping;
      const item = mappingLibrary.find((m) => m.id === id);
      addMappingAction(item);
    });
  }

  // Upper mapping library click-to-add toggle
  if (pickToggleBtn) {
    pickToggleBtn.addEventListener('click', () => {
      if (!state.smartPickMode && state.smartActionsSequence.length >= MAX_ACTIONS) {
        showFeedback('이미 4개 동작이 모두 채워져 있습니다.', true, 2400);
        return;
      }
      state.smartPickMode = !state.smartPickMode;
      updatePickModeUI();
      if (state.smartPickMode && libraryContainer) {
        libraryContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // Clear entire action sequence
  if (sequenceClearBtn) {
    sequenceClearBtn.addEventListener('click', () => {
      stopSimulation();
      state.smartActionsSequence = [];
      renderSequence();
    });
  }

  // Sequential Smart Action Simulation Runner
  if (runSmartBtn) {
    runSmartBtn.addEventListener('click', () => {
      if (isSimulating) return;

      const triggerText = getTriggerSummaryText();
      if (!triggerText) {
        showFeedback('STEP 1에서 트리거 버튼 또는 트리거 키를 1개 이상 설정해 주세요.', true, 3000);
        return;
      }
      if (state.smartActionsSequence.length === 0) {
        showFeedback('STEP 2에서 실행할 동작을 1개 이상 추가해 주세요.', true, 3000);
        return;
      }

      stopSimulation();
      isSimulating = true;
      runSmartBtn.disabled = true;
      runSmartBtn.textContent = '시뮬레이션 실행 중...';

      const items = sequenceList.querySelectorAll('.sa-seq-item');
      const actions = [...state.smartActionsSequence];
      const stepDelay = 520;

      showFeedback(`[트리거 감지] ${triggerText}`, false, 0);

      actions.forEach((action, idx) => {
        const timerId = setTimeout(() => {
          items.forEach((el, i) => {
            el.classList.toggle('is-running', i === idx);
            if (i < idx) el.classList.add('is-done');
          });
          const label = action.type === 'key' ? `[${action.key}] 키 입력` : action.label;
          showFeedback(`실행 중 (${idx + 1}/${actions.length}): ${label}`, false, 0);
        }, idx * stepDelay + 180);
        simulationTimers.push(timerId);
      });

      const doneTimerId = setTimeout(() => {
        items.forEach((el) => {
          el.classList.remove('is-running');
          el.classList.add('is-done');
        });
        const flowText = actions
          .map((a) => (a.type === 'key' ? `[${a.key}]` : a.label))
          .join(' → ');
        showFeedback(`완료 ✓  (${triggerText})  ⇒  ${flowText}`, false, 4200);
        isSimulating = false;
        runSmartBtn.disabled = false;
        runSmartBtn.textContent = '스마트 액션 시뮬레이션 테스트 실행 ⚡';
      }, actions.length * stepDelay + 360);
      simulationTimers.push(doneTimerId);
    });
  }

  // Initial render
  renderMouseButtons();
  renderTriggerKeys();
  renderTriggerSummary();
  renderSingleKeyButton();
  renderSequence();
}

/**
 * 브랜드 정보 비동기 로딩 (fetch ./assets/data/content.json)
 * data.brand.title 및 data.brand.description 동적 렌더링
 */
function fetchBrandContent() {
  const brandTitleEl = document.getElementById('brand-dynamic-title');
  const brandDescEl = document.getElementById('brand-dynamic-description');

  fetch(`${BASE_URL}assets/data/content.json`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (data && data.brand && typeof data.brand === 'object') {
        if (brandTitleEl && typeof data.brand.title === 'string' && data.brand.title.trim()) {
          brandTitleEl.textContent = data.brand.title;
        }
        if (brandDescEl && typeof data.brand.description === 'string' && data.brand.description.trim()) {
          brandDescEl.textContent = data.brand.description;
        }
      }
    })
    .catch((error) => {
      console.warn('content.json 로딩 오류 (기본 텍스트 유지):', error);
      // Fallback content already present in HTML
    });
}

/**
 * 상단 사양 서랍 하단 Credits 안내 패널 토글 제어
 */
function initCredits() {
  const toggleBtn = document.getElementById('credits-toggle-btn');
  const closeBtn = document.getElementById('credits-close-btn');
  const panel = document.getElementById('drawer-credits-panel');

  if (!toggleBtn || !panel) return;

  function setCreditsOpen(isOpen) {
    panel.classList.toggle('open', isOpen);
    panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggleBtn.classList.toggle('active', isOpen);
  }

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = panel.classList.contains('open');
    setCreditsOpen(!isCurrentlyOpen);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      setCreditsOpen(false);
    });
  }
}
