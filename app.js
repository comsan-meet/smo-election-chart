(() => {
  'use strict';

  const STORAGE_KEY = 'smo_election_chart_v1';
  const CORPORATE_PALETTE = ['#007aff', '#af52de', '#ff9500', '#00a896', '#ff2d55'];
  const AFFILIATION_LABELS = {
    smo: 'สโมสร',
    comsan: 'คมสัน',
    independent: 'อิสระ'
  };
  const isExportMode = new URLSearchParams(window.location.search).get('export') === '1';

  let workspaceData = null; // { version: 2, activePlanId, plans: [{ id, name, updatedAt, data }] }
  let chartData = null;
  let planModalMode = 'rename'; // 'rename' | 'duplicate' | 'new-default'
  let activeHomeTab = 'recents'; // 'recents' | 'all' | 'templates'
  let homeSearchQuery = '';
  let selectedNewTemplate = 'blank';
  let activeFilter = null; // 'confirmed' | 'inviting' | 'deciding' | 'vacant' | null
  let activeAffFilter = 'all'; // 'all' | 'smo' | 'comsan' | 'independent' | 'none'
  let activeMajorFilter = 'all'; // 'all' | 'AI' | 'CS' | 'GIS' | 'CY' | 'IT'
  let showAffiliationView = true;
  let showCustomLinks = true;
  let showPhotos = true;
  let searchQuery = '';
  let currentZoom = 1;
  let panX = 0;
  let panY = 0;
  let isFitMode = true;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;
  let didDragPan = false;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  // Cropper state
  let cropImage = null;
  let cropScale = 1;
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let cropDragging = false;
  let cropDragStartX = 0;
  let cropDragStartY = 0;
  let cropDragOriginX = 0;
  let cropDragOriginY = 0;

  // Link mode state
  let isLinkMode = false;
  let linkSourceId = null;
  let editingLinkId = null;
  let pendingLinkPair = null; // { fromId, toId }
  let selectedLinkColor = '#facc15';
  let selectedLinkStyle = 'dashed';

  // Modal state
  let editingTarget = null; // { kind: 'president' | 'executive' | 'assistant' | 'deptMember', execIdx?, subIdx?, deptIdx?, memIdx? }
  let viewingContactTarget = null;
  let selectedModalStatus = 'confirmed';
  let selectedModalAffiliation = '';
  let pendingPhotoDataUrl = '';
  let editingDeptIdx = null; // number or null (when adding new dept)

  // DOM refs
  const viewport = document.getElementById('viewport');
  const zoomWrapper = document.getElementById('zoom-wrapper');
  const chartStage = document.getElementById('chart-stage');
  const connectorLayer = document.getElementById('connector-layer');
  const customLinksLayer = document.getElementById('custom-links-layer');
  const presidentSlot = document.getElementById('president-slot');
  const executivesRow = document.getElementById('executives-row');
  const departmentsRow = document.getElementById('departments-row');
  const toastEl = document.getElementById('toast');
  const legendAffDivider = document.getElementById('legend-aff-divider');
  const legendAffGroup = document.getElementById('legend-aff-group');

  // Toolbar refs
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const zoomFitBtn = document.getElementById('btn-zoom-fit');
  const zoomPercentEl = document.getElementById('zoom-percent');
  const moreMenuBtn = document.getElementById('btn-more-menu');
  const moreMenu = document.getElementById('more-menu');
  const btnPlanSwitcher = document.getElementById('btn-plan-switcher');
  const currentPlanNameEl = document.getElementById('current-plan-name');
  const planMenu = document.getElementById('plan-menu');
  const planListEl = document.getElementById('plan-list');
  const planModal = document.getElementById('plan-modal');
  const planForm = document.getElementById('plan-form');
  const planModalTitle = document.getElementById('plan-modal-title');
  const inputPlanName = document.getElementById('input-plan-name');

  // Home / Start Screen refs
  const homeScreen = document.getElementById('home-screen');
  const homeDocGrid = document.getElementById('home-doc-grid');
  const homeSearchInput = document.getElementById('home-search-input');
  const btnBackHome = document.getElementById('btn-back-home');
  const newChartModal = document.getElementById('new-chart-modal');
  const newChartForm = document.getElementById('new-chart-form');
  const inputNewChartName = document.getElementById('input-new-chart-name');

  const btnBgPicker = document.getElementById('btn-bg-picker');
  const bgMenu = document.getElementById('bg-menu');
  const bgSwatchDot = document.getElementById('bg-swatch-dot');
  const inputBgColor = document.getElementById('input-bg-color');
  const inputBgImage = document.getElementById('input-bg-image');
  const btnClearBgImage = document.getElementById('btn-clear-bg-image');
  const btnToggleAffView = document.getElementById('btn-toggle-aff-view');
  const btnToggleLinksView = document.getElementById('btn-toggle-links-view');
  const btnTogglePhotoView = document.getElementById('btn-toggle-photo-view');
  const btnLinkMode = document.getElementById('btn-link-mode');
  const btnManageLinks = document.getElementById('btn-manage-links');
  const linkModeBanner = document.getElementById('link-mode-banner');
  const linkModeText = document.getElementById('link-mode-text');

  // Hover photo preview refs
  const photoHoverCard = document.getElementById('photo-hover-card');
  const photoHoverImg = document.getElementById('photo-hover-img');
  const photoHoverName = document.getElementById('photo-hover-name');
  const photoHoverSub = document.getElementById('photo-hover-sub');

  // Hover department detail refs
  const deptHoverCard = document.getElementById('dept-hover-card');
  const deptHoverName = document.getElementById('dept-hover-name');
  const deptHoverNameEn = document.getElementById('dept-hover-name-en');
  const deptHoverDesc = document.getElementById('dept-hover-desc');
  const deptHoverStats = document.getElementById('dept-hover-stats');

  // Dept modal extra inputs
  const inputDeptNameEn = document.getElementById('input-dept-name-en');
  const inputDeptDesc = document.getElementById('input-dept-desc');

  // Crop modal refs
  const cropModal = document.getElementById('crop-modal');
  const cropStage = document.getElementById('crop-stage');
  const cropCanvas = document.getElementById('crop-canvas');
  const cropZoomRange = document.getElementById('crop-zoom-range');
  const cropZoomVal = document.getElementById('crop-zoom-val');

  // Dept parents checklist
  const deptParentsList = document.getElementById('dept-parents-list');

  // Photo & Contact inputs inside member modal
  const memberPhotoPreview = document.getElementById('member-photo-preview');
  const inputPhotoFile = document.getElementById('input-photo-file');
  const btnPickPhoto = document.getElementById('btn-pick-photo');
  const btnRemovePhoto = document.getElementById('btn-remove-photo');
  const inputContactPhone = document.getElementById('input-contact-phone');
  const inputContactLine = document.getElementById('input-contact-line');
  const inputContactIg = document.getElementById('input-contact-ig');
  const inputContactFb = document.getElementById('input-contact-fb');
  const inputContactNote = document.getElementById('input-contact-note');

  // Contact quick viewer modal refs
  const contactModal = document.getElementById('contact-modal');
  const contactViewAvatar = document.getElementById('contact-view-avatar');
  const contactViewName = document.getElementById('contact-view-name');
  const contactViewSub = document.getElementById('contact-view-sub');
  const contactViewList = document.getElementById('contact-view-list');

  // Link modals refs
  const linkModal = document.getElementById('link-modal');
  const linkForm = document.getElementById('link-form');
  const linkModalTitle = document.getElementById('link-modal-title');
  const linkModalPair = document.getElementById('link-modal-pair');
  const inputLinkLabel = document.getElementById('input-link-label');
  const btnDeleteLink = document.getElementById('btn-delete-link');

  const manageLinksModal = document.getElementById('manage-links-modal');
  const manageLinksList = document.getElementById('manage-links-list');
  const hiddenStructuralBar = document.getElementById('hidden-structural-bar');
  const hiddenStructuralText = document.getElementById('hidden-structural-text');

  // Member modal refs
  const memberModal = document.getElementById('member-modal');
  const memberForm = document.getElementById('member-form');
  const memberModalTitle = document.getElementById('member-modal-title');
  const memberModalContext = document.getElementById('member-modal-context');
  const inputPosition = document.getElementById('input-position');
  const inputName = document.getElementById('input-name');
  const inputMajor = document.getElementById('input-major');
  const inputYear = document.getElementById('input-year');
  const inputVacantNote = document.getElementById('input-vacant-note');
  const inputVacantBadge = document.getElementById('input-vacant-badge');
  const personFields = document.getElementById('person-fields');
  const vacantFields = document.getElementById('vacant-fields');
  const btnAddSubExec = document.getElementById('btn-add-sub-exec');
  const btnDeleteMember = document.getElementById('btn-delete-member');

  // Dept modal refs
  const deptModal = document.getElementById('dept-modal');
  const deptForm = document.getElementById('dept-form');
  const deptModalTitle = document.getElementById('dept-modal-title');
  const inputDeptName = document.getElementById('input-dept-name');
  const deptExistingActions = document.getElementById('dept-existing-actions');
  const btnDeleteDept = document.getElementById('btn-delete-dept');

  // Header modal refs
  const headerModal = document.getElementById('header-modal');
  const headerForm = document.getElementById('header-form');
  const inputChartTitle = document.getElementById('input-chart-title');
  const inputChartSubtitle = document.getElementById('input-chart-subtitle');

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    if (isExportMode) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, duration);
  }

  function ensureChartMeta(data) {
    if (!Array.isArray(data.customLinks)) data.customLinks = [];
    if (!Array.isArray(data.hiddenStructuralKeys)) data.hiddenStructuralKeys = [];
    if (!data.background || typeof data.background !== 'object') {
      data.background = { value: 'default', image: '' };
    }
    const defaultDepts = (window.DEFAULT_CHART_DATA && window.DEFAULT_CHART_DATA.departments) || [];
    const defaultDeptById = new Map(defaultDepts.map((d) => [d.id, d]));

    const execs = data.executives || [];
    const defaultParentId = execs.length > 0 ? execs[Math.floor(execs.length / 2)].id : null;
    (data.departments || []).forEach((dept) => {
      if (!Array.isArray(dept.parentExecIds)) {
        dept.parentExecIds = defaultParentId ? [defaultParentId] : [];
      }
      const fallback = defaultDeptById.get(dept.id);
      if (dept.nameEn === undefined) {
        dept.nameEn = fallback ? fallback.nameEn : '';
      }
      if (dept.description === undefined) {
        dept.description = fallback ? fallback.description : '';
      }
    });
    return data;
  }

  function isLightColor(hex) {
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return false;
    let c = hex.slice(1);
    if (c.length === 3) c = c.split('').map((ch) => ch + ch).join('');
    if (c.length !== 6) return false;
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62;
  }

  function isLightBackground() {
    const bg = (chartData && chartData.background) || { value: 'default', image: '' };
    if (bg.image) return false;
    if (!bg.value || bg.value === 'default') return true;
    return isLightColor(bg.value);
  }

  function applyBackground() {
    if (!chartData) return;
    ensureChartMeta(chartData);
    const bg = chartData.background;
    const isDefault = !bg.image && (!bg.value || bg.value === 'default');

    chartStage.classList.toggle('theme-custom', !isDefault);
    chartStage.classList.toggle('theme-light', isLightBackground());
    viewport.classList.toggle('theme-custom', !isDefault);

    let exportBgCss = 'linear-gradient(180deg, #f5f5f7 0%, #ebedf2 100%)';
    if (bg.image) {
      exportBgCss = `#f5f5f7 url("${bg.image}") center/cover no-repeat`;
      viewport.style.background = exportBgCss;
    } else if (!isDefault) {
      exportBgCss = bg.value;
      viewport.style.background = bg.value;
    } else {
      // Apple Freeform subtle dot-grid canvas in interactive view
      viewport.style.background = '';
      viewport.style.backgroundColor = '#f5f5f7';
      viewport.style.backgroundImage = 'radial-gradient(rgba(0, 0, 0, 0.065) 1px, transparent 1px)';
      viewport.style.backgroundSize = '24px 24px';
    }

    // In export mode (or html-to-image), apply clean solid/gradient background directly to chartStage
    chartStage.style.background = document.body.classList.contains('export-mode') ? exportBgCss : 'transparent';

    if (bgSwatchDot) {
      if (bg.image) {
        bgSwatchDot.style.background = `url("${bg.image}") center/cover`;
      } else if (isDefault) {
        bgSwatchDot.style.background = 'linear-gradient(135deg, #f5f5f7, #d2d2d7)';
      } else {
        bgSwatchDot.style.background = bg.value;
      }
    }

    if (inputBgColor && bg.value && bg.value.startsWith('#')) {
      inputBgColor.value = bg.value;
    }
    if (btnClearBgImage) {
      btnClearBgImage.classList.toggle('hidden', !bg.image);
    }
    document.querySelectorAll('#bg-preset-grid .bg-preset-btn').forEach((btn) => {
      btn.classList.toggle('active', !bg.image && btn.dataset.bg === (bg.value || 'default'));
    });
  }

  // ===================== HOVER PHOTO ZOOM =====================
  function showHoverPhoto(member, clientX, clientY) {
    if (isExportMode || !photoHoverCard || !member || !member.photo || member.status === 'vacant') return;
    photoHoverImg.src = member.photo;
    photoHoverName.textContent = member.name || member.position || '';
    const subParts = [member.position || '', formatMeta(member)].filter(Boolean);
    photoHoverSub.textContent = subParts.join(' • ');
    photoHoverCard.classList.remove('hidden');
    positionHoverPhoto(clientX, clientY);
  }

  function positionHoverPhoto(clientX, clientY) {
    if (!photoHoverCard || photoHoverCard.classList.contains('hidden')) return;
    const pad = 16;
    const cardW = 190;
    const cardH = 235;
    let left = clientX + 18;
    let top = clientY - cardH / 2;
    if (left + cardW + pad > window.innerWidth) {
      left = clientX - cardW - 18;
    }
    if (top < 64) top = 64;
    if (top + cardH + pad > window.innerHeight) {
      top = window.innerHeight - cardH - pad;
    }
    photoHoverCard.style.left = `${Math.round(left)}px`;
    photoHoverCard.style.top = `${Math.round(top)}px`;
  }

  function hideHoverPhoto() {
    if (photoHoverCard) photoHoverCard.classList.add('hidden');
  }

  // ===================== HOVER DEPARTMENT DETAIL =====================
  function showDeptHover(dept, clientX, clientY) {
    if (isExportMode || !deptHoverCard || !dept) return;
    deptHoverName.textContent = dept.name || '';
    if (dept.nameEn && dept.nameEn.trim()) {
      deptHoverNameEn.textContent = dept.nameEn.trim();
      deptHoverNameEn.classList.remove('hidden');
    } else {
      deptHoverNameEn.classList.add('hidden');
    }
    deptHoverDesc.textContent = (dept.description && dept.description.trim())
      ? dept.description.trim()
      : 'ยังไม่ได้ระบุรายละเอียดฝ่าย (คลิกที่ชื่อฝ่ายเพื่อเพิ่มรายละเอียด)';

    const members = dept.members || [];
    const cCount = members.filter((m) => m.status === 'confirmed').length;
    const iCount = members.filter((m) => m.status === 'inviting').length;
    const dCount = members.filter((m) => m.status === 'deciding').length;
    const vCount = members.filter((m) => m.status === 'vacant').length;
    const parts = [`ตำแหน่งทั้งหมด ${members.length}`];
    if (cCount) parts.push(`ยืนยัน ${cCount}`);
    if (iCount) parts.push(`ทาบทาม ${iCount}`);
    if (dCount) parts.push(`ตัดสินใจ ${dCount}`);
    if (vCount) parts.push(`ว่าง ${vCount}`);
    deptHoverStats.textContent = parts.join(' • ');

    deptHoverCard.classList.remove('hidden');
    positionDeptHover(clientX, clientY);
  }

  function positionDeptHover(clientX, clientY) {
    if (!deptHoverCard || deptHoverCard.classList.contains('hidden')) return;
    const pad = 14;
    const cardW = 304;
    const cardH = deptHoverCard.offsetHeight || 160;
    let left = clientX - cardW / 2;
    let top = clientY - cardH - 22;
    if (left < pad) left = pad;
    if (left + cardW + pad > window.innerWidth) left = window.innerWidth - cardW - pad;
    if (top < 66) top = clientY + 24;
    deptHoverCard.style.left = `${Math.round(left)}px`;
    deptHoverCard.style.top = `${Math.round(top)}px`;
  }

  function hideDeptHover() {
    if (deptHoverCard) deptHoverCard.classList.add('hidden');
  }

  // ===================== INTERACTIVE PHOTO CROPPER =====================
  function drawCropCanvas() {
    if (!cropCanvas || !cropImage) return;
    const ctx = cropCanvas.getContext('2d');
    const size = cropCanvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#020a16';
    ctx.fillRect(0, 0, size, size);

    const baseScale = Math.max(size / cropImage.width, size / cropImage.height);
    const drawW = cropImage.width * baseScale * cropScale;
    const drawH = cropImage.height * baseScale * cropScale;
    const dx = (size - drawW) / 2 + cropOffsetX;
    const dy = (size - drawH) / 2 + cropOffsetY;
    ctx.drawImage(cropImage, dx, dy, drawW, drawH);
  }

  function openCropModal(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        cropImage = img;
        cropScale = 1;
        cropOffsetX = 0;
        cropOffsetY = 0;
        cropZoomRange.value = '1';
        cropZoomVal.textContent = '100%';
        cropModal.classList.remove('hidden');
        drawCropCanvas();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function closeCropModal() {
    cropModal.classList.add('hidden');
    cropImage = null;
  }

  function exportCroppedPhoto() {
    if (!cropImage) return '';
    const stageSize = cropCanvas.width; // 280
    const inset = 22; // matches .crop-circle-guide::after inset: 22px
    const cropBox = stageSize - inset * 2; // 236
    const outSize = 256;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const ctx = outCanvas.getContext('2d');

    const baseScale = Math.max(stageSize / cropImage.width, stageSize / cropImage.height);
    const drawW = cropImage.width * baseScale * cropScale;
    const drawH = cropImage.height * baseScale * cropScale;
    const dx = (stageSize - drawW) / 2 + cropOffsetX - inset;
    const dy = (stageSize - drawH) / 2 + cropOffsetY - inset;
    const ratio = outSize / cropBox;

    ctx.fillStyle = '#041226';
    ctx.fillRect(0, 0, outSize, outSize);
    ctx.drawImage(cropImage, dx * ratio, dy * ratio, drawW * ratio, drawH * ratio);
    return outCanvas.toDataURL('image/jpeg', 0.88);
  }

  function hasContactInfo(member) {
    if (!member || !member.contact) return false;
    const c = member.contact;
    return Boolean(
      (c.phone && c.phone.trim()) ||
      (c.line && c.line.trim()) ||
      (c.ig && c.ig.trim()) ||
      (c.fb && c.fb.trim()) ||
      (c.note && c.note.trim())
    );
  }

  function findMemberById(id) {
    if (!chartData || !id) return null;
    if (chartData.president && chartData.president.id === id) {
      return { member: chartData.president, label: chartData.president.name || chartData.president.position };
    }
    for (const ex of chartData.executives || []) {
      if (ex.id === id) return { member: ex, label: ex.name || ex.position };
      for (const sub of ex.children || []) {
        if (sub.id === id) return { member: sub, label: sub.name || sub.position };
      }
    }
    for (const d of chartData.departments || []) {
      for (const m of d.members || []) {
        if (m.id === id) return { member: m, label: `${m.name || m.position} (${d.name})` };
      }
    }
    return null;
  }

  function resizeImageToDataUrl(file, maxSize = 256) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('อ่านไฟล์รูปภาพไม่สำเร็จ'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
        img.onload = () => {
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          const canvas = document.createElement('canvas');
          canvas.width = maxSize;
          canvas.height = maxSize;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPhotoPreview(dataUrl) {
    if (!memberPhotoPreview) return;
    if (dataUrl) {
      memberPhotoPreview.innerHTML = `<img src="${dataUrl}" alt="Profile" />`;
      btnRemovePhoto.classList.remove('hidden');
    } else {
      memberPhotoPreview.innerHTML = `<span class="photo-placeholder"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span>`;
      btnRemovePhoto.classList.add('hidden');
    }
  }

  function normalizeWorkspace(raw) {
    const nowIso = new Date().toISOString();
    if (raw && raw.version === 2 && Array.isArray(raw.plans) && raw.plans.length > 0) {
      raw.plans.forEach((p) => {
        p.data = ensureChartMeta(p.data);
        if (!p.updatedAt) p.updatedAt = nowIso;
      });
      const exists = raw.plans.some((p) => p.id === raw.activePlanId);
      if (!exists) raw.activePlanId = raw.plans[0].id;
      return raw;
    }
    const initialChart = (raw && raw.president)
      ? ensureChartMeta(raw)
      : ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
    const planId = 'plan-main';
    return {
      version: 2,
      activePlanId: planId,
      plans: [
        { id: planId, name: 'แผนหลัก (Plan A)', updatedAt: nowIso, data: initialChart }
      ]
    };
  }

  function getTemplateDataByKey(key) {
    if (key === 'smo') return ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
    const templates = window.CHART_TEMPLATES || {};
    if (templates[key] && templates[key].data) {
      return ensureChartMeta(deepClone(templates[key].data));
    }
    return ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
  }

  function countPlanStats(data) {
    let total = 0;
    let confirmed = 0;
    const visit = (m) => {
      if (!m) return;
      total++;
      if ((m.status || 'confirmed') === 'confirmed') confirmed++;
    };
    visit(data.president);
    (data.executives || []).forEach((ex) => {
      visit(ex);
      (ex.children || []).forEach(visit);
    });
    (data.departments || []).forEach((d) => (d.members || []).forEach(visit));
    return { total, confirmed, depts: (data.departments || []).length, execs: (data.executives || []).length };
  }

  function buildMiniOrgThumbSvg(data) {
    const execCount = Math.min(Math.max((data.executives || []).length, 1), 5);
    const deptCount = Math.min(Math.max((data.departments || []).length, 1), 6);
    const bgVal = data.background && data.background.value && data.background.value !== 'default' ? data.background.value : '#f5f5f7';
    const isLight = bgVal === '#f5f5f7' || isLightColor(bgVal);
    const lineCol = isLight ? '#94a3b8' : 'rgba(255,255,255,0.45)';
    const cardFill = '#ffffff';
    const execNodes = [];
    const execSpacing = 120 / (execCount + 1);
    for (let i = 0; i < execCount; i++) {
      const cx = 10 + execSpacing * (i + 1);
      const col = CORPORATE_PALETTE[i % CORPORATE_PALETTE.length];
      execNodes.push(`<line x1="${cx}" y1="31" x2="${cx}" y2="39" stroke="${lineCol}" stroke-width="1.2" />`);
      execNodes.push(`<rect x="${cx - 10}" y="39" width="20" height="12" rx="3" fill="${cardFill}" stroke="rgba(0,0,0,0.08)" stroke-width="0.8" />`);
      execNodes.push(`<circle cx="${cx}" cy="39" r="2.2" fill="${col}" />`);
    }
    const firstExX = 10 + execSpacing;
    const lastExX = 10 + execSpacing * execCount;

    const deptNodes = [];
    const deptSpacing = 128 / (deptCount + 1);
    for (let j = 0; j < deptCount; j++) {
      const cx = 6 + deptSpacing * (j + 1);
      const col = CORPORATE_PALETTE[j % CORPORATE_PALETTE.length];
      deptNodes.push(`<line x1="${cx}" y1="62" x2="${cx}" y2="68" stroke="${lineCol}" stroke-width="1" />`);
      deptNodes.push(`<rect x="${cx - 8}" y="68" width="16" height="9" rx="2.5" fill="${cardFill}" stroke="${col}" stroke-width="1" />`);
      deptNodes.push(`<rect x="${cx - 8}" y="81" width="16" height="10" rx="2.5" fill="${cardFill}" stroke="rgba(0,0,0,0.08)" stroke-width="0.7" />`);
    }
    const firstDeptX = 6 + deptSpacing;
    const lastDeptX = 6 + deptSpacing * deptCount;

    return `
      <svg viewBox="0 0 140 102" width="100%" height="100%" style="background:${bgVal};border-radius:10px;">
        <rect x="54" y="9" width="32" height="13" rx="3.5" fill="${cardFill}" stroke="rgba(0,0,0,0.1)" stroke-width="0.8" />
        <rect x="59" y="9" width="22" height="2" rx="1" fill="#1d1d1f" />
        <line x1="70" y1="22" x2="70" y2="31" stroke="${lineCol}" stroke-width="1.2" />
        <line x1="${firstExX}" y1="31" x2="${lastExX}" y2="31" stroke="${lineCol}" stroke-width="1.2" />
        ${execNodes.join('')}
        <line x1="70" y1="51" x2="70" y2="62" stroke="${lineCol}" stroke-width="1.2" />
        <line x1="${firstDeptX}" y1="62" x2="${lastDeptX}" y2="62" stroke="${lineCol}" stroke-width="1.2" />
        ${deptNodes.join('')}
      </svg>
    `;
  }

  function formatShortDate(iso) {
    if (!iso) return 'วันนี้';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return 'ล่าสุด';
    }
  }

  function openEditorForPlan(planId) {
    if (planId && workspaceData) {
      workspaceData.activePlanId = planId;
      const p = getActivePlan();
      if (p) p.updatedAt = new Date().toISOString();
      syncActiveChartRef();
      persistData(true);
    }
    if (homeScreen) {
      homeScreen.classList.add('hidden');
    }
    renderChart(true);
    fitToViewport();
    drawConnectors();
  }

  function showHomeScreen() {
    if (!homeScreen || isExportMode) return;
    if (isLinkMode) setLinkMode(false);
    hideHoverPhoto();
    hideDeptHover();
    renderHomeGrid();
    homeScreen.classList.remove('hidden');
  }

  function renderHomeGrid() {
    if (!homeDocGrid || !workspaceData) return;
    homeDocGrid.innerHTML = '';
    const q = homeSearchQuery.trim().toLowerCase();

    if (activeHomeTab === 'templates') {
      const templateList = [
        { key: 'blank', ...window.CHART_TEMPLATES.blank },
        { key: 'corporate', ...window.CHART_TEMPLATES.corporate },
        { key: 'project', ...window.CHART_TEMPLATES.project },
        {
          key: 'smo',
          title: 'โครงสร้างสโมสรนักศึกษา',
          subtitle: 'นายกฯ + 5 ผู้บริหาร + 12 ฝ่ายครบชุด',
          badge: 'เทมเพลต',
          accent: '#ff9500',
          data: window.DEFAULT_CHART_DATA
        }
      ].filter((t) => !q || t.title.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q));

      templateList.forEach((tpl) => {
        const card = document.createElement('div');
        card.className = 'doc-card';
        card.innerHTML = `
          <div class="doc-thumb">
            ${buildMiniOrgThumbSvg(tpl.data)}
            <span class="doc-thumb-badge" style="background:${tpl.accent}">${tpl.badge}</span>
          </div>
          <div class="doc-info">
            <div class="doc-title"></div>
            <div class="doc-meta"></div>
          </div>
        `;
        card.querySelector('.doc-title').textContent = tpl.title;
        card.querySelector('.doc-meta').textContent = tpl.subtitle;
        card.addEventListener('click', () => {
          openNewChartModal(tpl.key, tpl.title);
        });
        homeDocGrid.appendChild(card);
      });
      return;
    }

    let plans = [...workspaceData.plans];
    if (activeHomeTab === 'recents') {
      plans.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    }
    if (q) {
      plans = plans.filter((p) => (p.name || '').toLowerCase().includes(q));
    }

    if (plans.length === 0) {
      homeDocGrid.innerHTML = '<div class="empty-state-msg" style="grid-column:1/-1;">ไม่พบผังที่ตรงกับคำค้นหา</div>';
      return;
    }

    plans.forEach((plan) => {
      const stats = countPlanStats(plan.data);
      const isActive = plan.id === workspaceData.activePlanId;
      const card = document.createElement('div');
      card.className = `doc-card${isActive ? ' active-doc' : ''}`;
      card.dataset.planId = plan.id;
      card.innerHTML = `
        <div class="doc-thumb">
          ${buildMiniOrgThumbSvg(plan.data)}
          ${isActive ? '<span class="doc-thumb-badge">ล่าสุด</span>' : ''}
          <div class="doc-thumb-actions">
            <button type="button" class="doc-mini-btn dup-btn" title="ทำสำเนา">⧉</button>
            <button type="button" class="doc-mini-btn danger del-btn" title="ลบผังนี้">×</button>
          </div>
        </div>
        <div class="doc-info">
          <div class="doc-title"></div>
          <div class="doc-meta"></div>
        </div>
      `;
      card.querySelector('.doc-title').textContent = plan.name;
      card.querySelector('.doc-meta').textContent = `${stats.depts} ฝ่าย • ${stats.total} ตำแหน่ง • ${formatShortDate(plan.updatedAt)}`;

      card.querySelector('.dup-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        const newId = uid('plan');
        workspaceData.plans.push({
          id: newId,
          name: `${plan.name} (สำเนา)`,
          updatedAt: new Date().toISOString(),
          data: ensureChartMeta(deepClone(plan.data))
        });
        await persistData(true);
        renderPlanSwitcher();
        renderHomeGrid();
        showToast(`ทำสำเนา "${plan.name}" แล้ว`);
      });

      card.querySelector('.del-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        if (workspaceData.plans.length <= 1) {
          showToast('ต้องมีอย่างน้อย 1 ผัง ไม่สามารถลบผังสุดท้ายได้');
          return;
        }
        const ok = window.confirm(`ต้องการลบผัง "${plan.name}" ใช่หรือไม่?`);
        if (!ok) return;
        workspaceData.plans = workspaceData.plans.filter((p) => p.id !== plan.id);
        if (workspaceData.activePlanId === plan.id) {
          workspaceData.activePlanId = workspaceData.plans[0].id;
          syncActiveChartRef();
        }
        await persistData(true);
        renderPlanSwitcher();
        renderHomeGrid();
        showToast(`ลบผัง "${plan.name}" แล้ว`);
      });

      card.addEventListener('click', () => openEditorForPlan(plan.id));
      homeDocGrid.appendChild(card);
    });
  }

  function setNewChartTemplate(key) {
    selectedNewTemplate = key || 'blank';
    document.querySelectorAll('#template-pick-grid .tpl-pick-card').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.tpl === selectedNewTemplate);
    });
  }

  function openNewChartModal(defaultTpl = 'blank', suggestedName = '') {
    if (!newChartModal) return;
    setNewChartTemplate(defaultTpl);
    const num = (workspaceData ? workspaceData.plans.length : 0) + 1;
    inputNewChartName.value = suggestedName || `ผังโครงสร้าง ${num}`;
    newChartModal.classList.remove('hidden');
    setTimeout(() => {
      inputNewChartName.focus();
      inputNewChartName.select();
    }, 40);
  }

  function closeNewChartModal() {
    if (newChartModal) newChartModal.classList.add('hidden');
  }

  function getActivePlan() {
    if (!workspaceData || !workspaceData.plans.length) return null;
    return workspaceData.plans.find((p) => p.id === workspaceData.activePlanId) || workspaceData.plans[0];
  }

  function syncActiveChartRef() {
    const plan = getActivePlan();
    chartData = plan ? plan.data : ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
    renderPlanSwitcher();
  }

  function renderPlanSwitcher() {
    if (!workspaceData || !planListEl) return;
    const active = getActivePlan();
    if (currentPlanNameEl && active) {
      currentPlanNameEl.textContent = active.name;
    }
    planListEl.innerHTML = '';
    workspaceData.plans.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `plan-item-btn${p.id === workspaceData.activePlanId ? ' active' : ''}`;
      const label = document.createElement('span');
      label.textContent = p.name;
      btn.appendChild(label);
      if (p.id === workspaceData.activePlanId) {
        const badge = document.createElement('span');
        badge.className = 'plan-item-badge';
        badge.textContent = 'ใช้งานอยู่';
        btn.appendChild(badge);
      }
      btn.addEventListener('click', async () => {
        if (p.id === workspaceData.activePlanId) {
          planMenu.classList.add('hidden');
          return;
        }
        workspaceData.activePlanId = p.id;
        syncActiveChartRef();
        planMenu.classList.add('hidden');
        renderChart();
        fitToViewport();
        await persistData(true);
        showToast(`สลับไปที่ "${p.name}" แล้ว`);
      });
      planListEl.appendChild(btn);
    });
  }

  function openPlanModal(mode) {
    planModalMode = mode;
    const active = getActivePlan();
    if (mode === 'rename') {
      planModalTitle.textContent = 'เปลี่ยนชื่อแพลน';
      inputPlanName.value = active ? active.name : '';
    } else if (mode === 'duplicate') {
      planModalTitle.textContent = 'สร้างแพลนใหม่ (คัดลอกจากแพลนนี้)';
      inputPlanName.value = `แผนสำรอง ${workspaceData.plans.length + 1}`;
    } else {
      planModalTitle.textContent = 'สร้างแพลนใหม่ (เริ่มจากค่าเริ่มต้น)';
      inputPlanName.value = `แผนใหม่ ${workspaceData.plans.length + 1}`;
    }
    planModal.classList.remove('hidden');
    setTimeout(() => {
      inputPlanName.focus();
      inputPlanName.select();
    }, 40);
  }

  function closePlanModal() {
    if (planModal) planModal.classList.add('hidden');
  }

  async function loadInitialData() {
    if (window.smoAPI && window.smoAPI.loadData) {
      try {
        const res = await window.smoAPI.loadData();
        if (res && res.ok && res.data) {
          return normalizeWorkspace(res.data);
        }
      } catch (_) {}
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed) return normalizeWorkspace(parsed);
      }
    } catch (_) {}
    return normalizeWorkspace(null);
  }

  async function persistData(silent = false) {
    if (isExportMode || !workspaceData) return;
    const active = getActivePlan();
    if (active) active.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaceData));
    } catch (_) {}
    if (window.smoAPI && window.smoAPI.saveData) {
      const res = await window.smoAPI.saveData(workspaceData);
      if (res && res.ok && !silent) {
        showToast('บันทึกข้อมูลอัตโนมัติแล้ว');
      }
    } else if (!silent) {
      showToast('บันทึกข้อมูลแล้ว');
    }
  }

  function formatMeta(member) {
    const parts = [];
    if (member.major && member.major.trim()) parts.push(`สาขา ${member.major.trim()}`);
    if (member.year && member.year.trim()) parts.push(`ชั้นปี ${member.year.trim()}`);
    return parts.join(' • ');
  }

  function matchesFilterAndSearch(member, deptName = '') {
    const statusOk = !activeFilter || member.status === activeFilter;

    let affOk = true;
    if (activeAffFilter !== 'all') {
      const aff = member.affiliation || '';
      if (member.status === 'vacant') {
        affOk = false;
      } else if (activeAffFilter === 'none') {
        affOk = !aff;
      } else {
        affOk = aff === activeAffFilter;
      }
    }

    let majorOk = true;
    if (activeMajorFilter !== 'all') {
      if (member.status === 'vacant') {
        majorOk = false;
      } else {
        majorOk = (member.major || '').trim().toUpperCase() === activeMajorFilter.toUpperCase();
      }
    }

    if (!searchQuery) return { statusOk: statusOk && affOk && majorOk, searchHit: false };
    const q = searchQuery.toLowerCase();
    const affLabel = AFFILIATION_LABELS[member.affiliation] || '';
    const haystack = [
      member.position || '',
      member.name || '',
      member.major || '',
      member.year ? `ปี ${member.year}` : '',
      affLabel,
      deptName || ''
    ].join(' ').toLowerCase();
    const searchHit = haystack.includes(q);
    return { statusOk: statusOk && affOk && majorOk, searchHit };
  }

  function createMemberCard(member, sizeClass, onClick, targetObj, deptName = '') {
    const card = document.createElement('div');
    const status = member.status || 'confirmed';
    card.className = `member-card ${sizeClass} status-${status}`;
    card.dataset.memberId = member.id;

    if (isLinkMode && linkSourceId === member.id) {
      card.classList.add('link-source');
    }

    // Filter / Search visual cue (never applied in export mode)
    if (!isExportMode) {
      const { statusOk, searchHit } = matchesFilterAndSearch(member, deptName);
      const hasAnyFilter = Boolean(activeFilter) || activeAffFilter !== 'all' || activeMajorFilter !== 'all';
      if (hasAnyFilter && !statusOk) {
        card.classList.add('dimmed');
      } else if (searchQuery) {
        if (searchHit) card.classList.add('highlighted');
        else card.classList.add('dimmed');
      }
    }

    // Affiliation badge (top-left pill) when view is enabled and member is not vacant
    if (showAffiliationView && status !== 'vacant' && member.affiliation && AFFILIATION_LABELS[member.affiliation]) {
      const affBadge = document.createElement('span');
      affBadge.className = `aff-badge ${member.affiliation}`;
      affBadge.textContent = AFFILIATION_LABELS[member.affiliation];
      card.appendChild(affBadge);
    }

    const topBar = document.createElement('div');
    topBar.className = 'card-top-bar';
    topBar.textContent = member.position || 'ตำแหน่ง';
    card.appendChild(topBar);

    const hasAvatar = showPhotos && status !== 'vacant' && Boolean(member.photo);
    const body = document.createElement('div');
    body.className = hasAvatar ? 'card-body has-avatar' : 'card-body';

    if (hasAvatar) {
      const img = document.createElement('img');
      img.className = 'card-avatar';
      img.src = member.photo;
      img.alt = member.name || '';
      body.appendChild(img);
    } else {
      const iconWrap = document.createElement('div');
      iconWrap.className = 'card-person-icon';
      iconWrap.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M5 20a7 7 0 0 1 14 0"></path></svg>`;
      body.appendChild(iconWrap);
    }

    const infoWrap = document.createElement('div');
    infoWrap.className = 'card-info';

    const posEl = document.createElement('div');
    posEl.className = 'member-pos';
    posEl.textContent = member.position || 'ตำแหน่ง';
    infoWrap.appendChild(posEl);

    const nameEl = document.createElement('div');
    nameEl.className = 'member-name';
    if (status === 'vacant') {
      nameEl.textContent = member.name && member.name.trim() ? member.name.trim() : '(ว่าง)';
    } else {
      nameEl.textContent = member.name && member.name.trim() ? member.name.trim() : '(ยังไม่ระบุชื่อ)';
    }
    infoWrap.appendChild(nameEl);

    if (status === 'vacant') {
      const noteEl = document.createElement('div');
      noteEl.className = 'vacant-note';
      noteEl.textContent = member.vacantNote || 'รอเปิดรับสมัคร / สรรหา';
      infoWrap.appendChild(noteEl);
    } else {
      const metaText = formatMeta(member);
      if (metaText) {
        const metaEl = document.createElement('div');
        metaEl.className = 'member-meta';
        metaEl.textContent = metaText;
        infoWrap.appendChild(metaEl);
      }
    }

    body.appendChild(infoWrap);
    card.appendChild(body);

    // Quick Contact button on card (hidden in export mode)
    if (!isExportMode && status !== 'vacant' && hasContactInfo(member)) {
      const contactBtn = document.createElement('button');
      contactBtn.type = 'button';
      contactBtn.className = 'contact-trigger-btn';
      contactBtn.title = 'ดูข้อมูลการติดต่อ (Contact)';
      contactBtn.innerHTML = `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`;
      contactBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isLinkMode) return;
        openContactModal(targetObj);
      });
      card.appendChild(contactBtn);
    }

    // Status badges (uniform pill on every dept card for 100% symmetry)
    if (status === 'confirmed') {
      if (sizeClass === 'size-dept') {
        const tag = document.createElement('span');
        tag.className = 'status-tag confirmed';
        tag.textContent = 'ยืนยันแล้ว';
        card.appendChild(tag);
      } else {
        const check = document.createElement('span');
        check.className = 'check-badge';
        check.innerHTML = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        card.appendChild(check);
      }
    } else if (status === 'inviting') {
      const tag = document.createElement('span');
      tag.className = 'status-tag inviting';
      tag.textContent = 'กำลังทาบทาม';
      card.appendChild(tag);
    } else if (status === 'deciding') {
      const tag = document.createElement('span');
      tag.className = 'status-tag deciding';
      tag.textContent = 'กำลังตัดสินใจ';
      card.appendChild(tag);
    } else if (status === 'vacant') {
      const badgeText = (member.vacantBadge && member.vacantBadge.trim())
        ? member.vacantBadge.trim()
        : (sizeClass === 'size-dept' ? 'ตำแหน่งว่าง' : '');
      if (badgeText) {
        const tag = document.createElement('span');
        tag.className = 'status-tag vacant';
        tag.textContent = badgeText;
        card.appendChild(tag);
      }
    }

    if (!isExportMode) {
      card.title = isLinkMode
        ? 'คลิกเพื่อเลือกเชื่อมเส้นความสัมพันธ์'
        : 'คลิกเพื่อแก้ไขชื่อ สาขา ชั้นปี ตำแหน่ง สถานะ รูปภาพ และข้อมูลติดต่อ';
      card.addEventListener('click', () => {
        if (didDragPan) return;
        hideHoverPhoto();
        if (isLinkMode) {
          handleLinkCardClick(member.id);
        } else {
          onClick();
        }
      });

      if (status !== 'vacant' && member.photo) {
        card.addEventListener('mouseenter', (e) => {
          if (!isPanning) showHoverPhoto(member, e.clientX, e.clientY);
        });
        card.addEventListener('mousemove', (e) => {
          if (!isPanning) positionHoverPhoto(e.clientX, e.clientY);
        });
        card.addEventListener('mouseleave', hideHoverPhoto);
      }
    }

    return card;
  }

  function updateSummaryCounts() {
    const counts = { confirmed: 0, inviting: 0, deciding: 0, vacant: 0 };
    const affCounts = { smo: 0, comsan: 0, independent: 0, none: 0 };
    const majorCounts = { AI: 0, CS: 0, GIS: 0, CY: 0, IT: 0 };
    const tally = (m) => {
      if (!m) return;
      const s = m.status || 'confirmed';
      if (counts[s] !== undefined) counts[s]++;
      if (s !== 'vacant') {
        const aff = m.affiliation || '';
        if (affCounts[aff] !== undefined) affCounts[aff]++;
        else affCounts.none++;

        const maj = (m.major || '').trim().toUpperCase();
        if (majorCounts[maj] !== undefined) majorCounts[maj]++;
      }
    };
    tally(chartData.president);
    (chartData.executives || []).forEach((ex) => {
      tally(ex);
      (ex.children || []).forEach(tally);
    });
    (chartData.departments || []).forEach((d) => {
      (d.members || []).forEach(tally);
    });

    const elC = document.getElementById('count-confirmed');
    const elI = document.getElementById('count-inviting');
    const elD = document.getElementById('count-deciding');
    const elV = document.getElementById('count-vacant');
    if (elC) elC.textContent = counts.confirmed;
    if (elI) elI.textContent = counts.inviting;
    if (elD) elD.textContent = counts.deciding;
    if (elV) elV.textContent = counts.vacant;

    const elAffSmo = document.getElementById('count-aff-smo');
    const elAffComsan = document.getElementById('count-aff-comsan');
    const elAffInd = document.getElementById('count-aff-independent');
    const elAffNone = document.getElementById('count-aff-none');
    if (elAffSmo) elAffSmo.textContent = affCounts.smo;
    if (elAffComsan) elAffComsan.textContent = affCounts.comsan;
    if (elAffInd) elAffInd.textContent = affCounts.independent;
    if (elAffNone) elAffNone.textContent = affCounts.none;

    ['AI', 'CS', 'GIS', 'CY', 'IT'].forEach((m) => {
      const el = document.getElementById(`count-major-${m}`);
      if (el) el.textContent = majorCounts[m];
    });

    const elLinks = document.getElementById('count-custom-links');
    if (elLinks) elLinks.textContent = (chartData.customLinks || []).length;
  }

  let connectorRafId = null;
  function scheduleConnectors() {
    if (connectorRafId) cancelAnimationFrame(connectorRafId);
    connectorRafId = requestAnimationFrame(() => {
      connectorRafId = null;
      drawConnectors();
    });
  }

  function renderChart(skipScheduleConnectors = false) {
    ensureChartMeta(chartData);
    applyBackground();
    if (legendAffDivider) legendAffDivider.classList.toggle('hidden', !showAffiliationView);
    if (legendAffGroup) legendAffGroup.classList.toggle('hidden', !showAffiliationView);

    // Level 1: President
    presidentSlot.innerHTML = '';
    const presTarget = { kind: 'president' };
    const presCard = createMemberCard(chartData.president, 'size-president', () => {
      openMemberModal(presTarget);
    }, presTarget);
    presCard.id = 'node-president';
    presidentSlot.appendChild(presCard);

    // Level 2: Executives
    executivesRow.innerHTML = '';
    (chartData.executives || []).forEach((exec, execIdx) => {
      const col = document.createElement('div');
      col.className = 'exec-column';

      const execTarget = { kind: 'executive', execIdx };
      const execCard = createMemberCard(exec, 'size-executive', () => {
        openMemberModal(execTarget);
      }, execTarget);
      execCard.dataset.execIdx = String(execIdx);
      col.appendChild(execCard);

      if (exec.children && exec.children.length > 0) {
        const subWrap = document.createElement('div');
        subWrap.className = 'exec-children';
        exec.children.forEach((sub, subIdx) => {
          const subTarget = { kind: 'assistant', execIdx, subIdx };
          const subCard = createMemberCard(sub, 'size-assistant', () => {
            openMemberModal(subTarget);
          }, subTarget);
          subCard.dataset.parentExecIdx = String(execIdx);
          subWrap.appendChild(subCard);
        });
        col.appendChild(subWrap);
      }

      executivesRow.appendChild(col);
    });

    // Level 3: Departments
    departmentsRow.innerHTML = '';
    const deptCount = Math.max(1, (chartData.departments || []).length);
    departmentsRow.style.gridTemplateColumns = `repeat(${deptCount}, minmax(0, 1fr))`;

    (chartData.departments || []).forEach((dept, deptIdx) => {
      const col = document.createElement('div');
      col.className = 'dept-col';

      const header = document.createElement('div');
      header.className = 'dept-header';
      header.dataset.deptIdx = String(deptIdx);
      header.dataset.deptId = dept.id;
      const accentColor = CORPORATE_PALETTE[deptIdx % CORPORATE_PALETTE.length];
      header.style.setProperty('--dept-accent', accentColor);
      header.dataset.accent = accentColor;

      const thSpan = document.createElement('span');
      thSpan.className = 'dept-name-th';
      thSpan.textContent = dept.name || '';
      header.appendChild(thSpan);

      if (dept.nameEn && dept.nameEn.trim()) {
        const enSpan = document.createElement('span');
        enSpan.className = 'dept-name-en';
        enSpan.textContent = dept.nameEn.trim();
        header.appendChild(enSpan);
      }

      if (!isExportMode) {
        header.addEventListener('click', () => {
          if (didDragPan) return;
          hideDeptHover();
          if (isLinkMode && linkSourceId) {
            handleLinkDeptClick(deptIdx);
          } else if (!isLinkMode) {
            openDeptModal(deptIdx);
          } else {
            showToast('กรุณาคลิกเลือกการ์ดผู้บริหารต้นทางก่อน แล้วค่อยคลิกกล่องฝ่าย');
          }
        });
        header.addEventListener('mouseenter', (e) => {
          if (!isPanning) showDeptHover(dept, e.clientX, e.clientY);
        });
        header.addEventListener('mousemove', (e) => {
          if (!isPanning) positionDeptHover(e.clientX, e.clientY);
        });
        header.addEventListener('mouseleave', hideDeptHover);
      }
      col.appendChild(header);

      const membersWrap = document.createElement('div');
      membersWrap.className = 'dept-members';
      (dept.members || []).forEach((mem, memIdx) => {
        const memTarget = { kind: 'deptMember', deptIdx, memIdx };
        const memCard = createMemberCard(mem, 'size-dept', () => {
          openMemberModal(memTarget);
        }, memTarget, dept.name);
        membersWrap.appendChild(memCard);
      });
      col.appendChild(membersWrap);

      if (!isExportMode) {
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'dept-add-btn';
        addBtn.textContent = '+ เพิ่มตำแหน่ง';
        addBtn.addEventListener('click', () => addMemberToDepartment(deptIdx));
        col.appendChild(addBtn);
      }

      departmentsRow.appendChild(col);
    });

    updateSummaryCounts();
    if (!skipScheduleConnectors) {
      scheduleConnectors();
    }
  }

  function getRelativeRect(el) {
    const stageRect = chartStage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = isExportMode ? 1 : currentZoom;
    return {
      left: (r.left - stageRect.left) / scale,
      right: (r.right - stageRect.left) / scale,
      top: (r.top - stageRect.top) / scale,
      bottom: (r.bottom - stageRect.top) / scale,
      width: r.width / scale,
      height: r.height / scale,
      cx: (r.left - stageRect.left + r.width / 2) / scale,
      cy: (r.top - stageRect.top + r.height / 2) / scale
    };
  }

  function drawConnectors() {
    const w = chartStage.offsetWidth;
    const h = chartStage.offsetHeight;
    connectorLayer.setAttribute('viewBox', `0 0 ${w} ${h}`);
    connectorLayer.setAttribute('width', w);
    connectorLayer.setAttribute('height', h);

    const hiddenSet = new Set(chartData.hiddenStructuralKeys || []);
    const paths = [];
    const hits = [];
    const dots = [];

    const addLine = (x1, y1, x2, y2, stroke = '#7aa7d9', width = 2, structKey = null, dashed = false) => {
      const dashAttr = dashed ? 'stroke-dasharray="4 4"' : '';
      paths.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" ${dashAttr} stroke-linecap="round" />`);
      if (structKey && !isExportMode) {
        hits.push(`<line class="structural-hit" data-struct-key="${structKey}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="transparent" stroke-width="14" stroke-linecap="round" />`);
      }
    };

    const addDot = (x, y, fill = '#cbe4ff', r = 4.6) => {
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" />`);
    };

    const presEl = document.getElementById('node-president');
    const execEls = Array.from(executivesRow.querySelectorAll('.member-card.size-executive'));
    const deptHeaderEls = Array.from(departmentsRow.querySelectorAll('.dept-header'));

    const lightBg = isLightBackground();
    const execLineColor = lightBg ? '#64748b' : '#94a3b8';
    const deptPalette = CORPORATE_PALETTE;

    // 1. President -> Executives (Thin formal gray orthogonal lines + bold colored circular node dots)
    if (presEl && execEls.length > 0) {
      const pRect = getRelativeRect(presEl);
      const visibleExecs = execEls
        .map((el, i) => ({ rect: getRelativeRect(el), key: `exec:${i}`, color: CORPORATE_PALETTE[i % CORPORATE_PALETTE.length] }))
        .filter((item) => !hiddenSet.has(item.key));

      if (visibleExecs.length > 0) {
        const busY = pRect.bottom + (visibleExecs[0].rect.top - pRect.bottom) / 2;
        addLine(pRect.cx, pRect.bottom, pRect.cx, busY, execLineColor, 1.8);

        const xs = [pRect.cx, ...visibleExecs.map((v) => v.rect.cx)];
        addLine(Math.min(...xs), busY, Math.max(...xs), busY, execLineColor, 1.8);

        visibleExecs.forEach(({ rect: er, key, color }) => {
          addLine(er.cx, busY, er.cx, er.top, execLineColor, 1.8, key);
          addDot(er.cx, er.top, color, 5.2);
        });
      }
    }

    // 2. Executives -> Assistants (Colored dashed line + circular dots)
    execEls.forEach((exEl, exArrIdx) => {
      const exIdx = exEl.dataset.execIdx;
      const subEls = Array.from(executivesRow.querySelectorAll(`.member-card.size-assistant[data-parent-exec-idx="${exIdx}"]`))
        .filter((subEl) => !hiddenSet.has(`sub:${subEl.dataset.memberId}`));
      if (subEls.length === 0) return;

      const exRect = getRelativeRect(exEl);
      const strokeColor = CORPORATE_PALETTE[exArrIdx % CORPORATE_PALETTE.length];
      const stemX = exRect.left + 16;

      const lastSubRect = getRelativeRect(subEls[subEls.length - 1]);
      addLine(stemX, exRect.bottom, stemX, lastSubRect.cy, strokeColor, 2, null, true);
      addDot(stemX, exRect.bottom, strokeColor, 4.6);

      subEls.forEach((subEl) => {
        const sr = getRelativeRect(subEl);
        const key = `sub:${subEl.dataset.memberId}`;
        addLine(stemX, sr.cy, sr.left, sr.cy, strokeColor, 2, key, true);
        addDot(sr.left, sr.cy, strokeColor, 4.6);
      });
    });

    // 3. Executives -> Departments (Dynamic multi-parent orthogonal bus lines + colored dots)
    if (execEls.length > 0 && deptHeaderEls.length > 0) {
      const execRectById = new Map();
      execEls.forEach((el, i) => {
        execRectById.set(el.dataset.memberId, { rect: getRelativeRect(el), color: CORPORATE_PALETTE[i % CORPORATE_PALETTE.length] });
      });
      const deptRectById = new Map();
      deptHeaderEls.forEach((el) => {
        deptRectById.set(el.dataset.deptId, { rect: getRelativeRect(el), color: el.dataset.accent || '#2563eb' });
      });

      const firstDeptTop = getRelativeRect(deptHeaderEls[0]).top;
      const groups = new Map();

      (chartData.departments || []).forEach((dept) => {
        const dInfo = deptRectById.get(dept.id);
        if (!dInfo) return;
        const parentIds = Array.isArray(dept.parentExecIds) ? dept.parentExecIds : [];
        parentIds.forEach((execId) => {
          if (!execRectById.has(execId)) return;
          if (!groups.has(execId)) groups.set(execId, []);
          groups.get(execId).push({ deptId: dept.id, rect: dInfo.rect, deptColor: dInfo.color });
        });
      });

      const activeExecIds = Array.from(groups.keys());
      activeExecIds.forEach((execId, laneIdx) => {
        const exInfo = execRectById.get(execId);
        const targets = groups.get(execId);
        if (!exInfo || !targets || targets.length === 0) return;

        const exRect = exInfo.rect;
        const color = activeExecIds.length === 1 ? execLineColor : exInfo.color;
        const busY = firstDeptTop - 18 - laneIdx * 10;

        addLine(exRect.cx, exRect.bottom, exRect.cx, busY, color, 1.8);
        addDot(exRect.cx, exRect.bottom, exInfo.color, 4.6);

        const xs = [exRect.cx, ...targets.map((t) => t.rect.cx)];
        addLine(Math.min(...xs), busY, Math.max(...xs), busY, color, 1.8);

        targets.forEach(({ deptId, rect: dr, deptColor }) => {
          const structKey = `deptLink:${execId}:${deptId}`;
          addLine(dr.cx, busY, dr.cx, dr.top, color, 1.8, structKey);
          addDot(dr.cx, dr.top, deptColor, 4.6);
        });
      });
    }

    // 4. Department Header -> Department Members (Vertical dotted colored chain with circular dots)
    const deptCols = Array.from(departmentsRow.querySelectorAll('.dept-col'));
    deptCols.forEach((col, colIdx) => {
      const header = col.querySelector('.dept-header');
      const cards = Array.from(col.querySelectorAll('.member-card.size-dept'));
      if (!header || cards.length === 0) return;
      const accent = header.dataset.accent || CORPORATE_PALETTE[colIdx % CORPORATE_PALETTE.length];
      let prevRect = getRelativeRect(header);
      cards.forEach((cardEl) => {
        const curRect = getRelativeRect(cardEl);
        addLine(prevRect.cx, prevRect.bottom, curRect.cx, curRect.top, accent, 2, null, true);
        addDot(prevRect.cx, prevRect.bottom, accent, 3.8);
        addDot(curRect.cx, curRect.top, accent, 3.8);
        prevRect = curRect;
      });
    });

    connectorLayer.innerHTML = paths.join('') + dots.join('') + hits.join('');
    drawCustomLinks(w, h);
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function drawCustomLinks(w, h) {
    if (!customLinksLayer) return;
    customLinksLayer.setAttribute('viewBox', `0 0 ${w} ${h}`);
    customLinksLayer.setAttribute('width', w);
    customLinksLayer.setAttribute('height', h);

    if (!showCustomLinks || !chartData.customLinks || chartData.customLinks.length === 0) {
      customLinksLayer.innerHTML = '';
      return;
    }

    const parts = [];
    chartData.customLinks.forEach((link, idx) => {
      const fromEl = chartStage.querySelector(`.member-card[data-member-id="${link.fromId}"]`);
      const toEl = chartStage.querySelector(`.member-card[data-member-id="${link.toId}"]`);
      if (!fromEl || !toEl) return;

      const r1 = getRelativeRect(fromEl);
      const r2 = getRelativeRect(toEl);
      const x1 = r1.cx;
      const y1 = r1.cy;
      const x2 = r2.cx;
      const y2 = r2.cy;

      // Quadratic Bezier curve with gentle perpendicular bend
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const bendSign = idx % 2 === 0 ? -1 : 1;
      const bend = Math.min(Math.max(dist * 0.16, 32), 110) * bendSign;
      const mx = (x1 + x2) / 2 - (dy / dist) * bend;
      const my = (y1 + y2) / 2 + (dx / dist) * bend;

      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const color = link.color || '#facc15';
      const dashAttr = link.style === 'solid' ? '' : 'stroke-dasharray="8 6"';

      // Glow under-stroke + crisp main path + endpoints
      parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-opacity="0.28" stroke-width="6" stroke-linecap="round" />`);
      parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" ${dashAttr} stroke-linecap="round" />`);
      parts.push(`<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5" fill="${color}" stroke="#041226" stroke-width="1.5" />`);
      parts.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.5" fill="${color}" stroke="#041226" stroke-width="1.5" />`);

      // Invisible clickable hit path
      if (!isExportMode) {
        parts.push(`<path class="custom-link-hit" data-link-id="${link.id}" d="${d}" fill="none" stroke="transparent" stroke-width="16" />`);
      }

      // Midpoint label pill (point on quadratic bezier at t=0.5)
      if (link.label && link.label.trim()) {
        const lx = 0.25 * x1 + 0.5 * mx + 0.25 * x2;
        const ly = 0.25 * y1 + 0.5 * my + 0.25 * y2;
        const text = link.label.trim();
        const boxW = Math.max(58, text.length * 7.8 + 22);
        const boxH = 24;
        parts.push(`
          <g class="custom-link-label-group" data-link-id="${link.id}">
            <rect x="${(lx - boxW / 2).toFixed(1)}" y="${(ly - boxH / 2).toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="12" fill="#ffffff" stroke="${color}" stroke-width="1.5" />
            <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="#1d1d1f" font-size="11.5" font-weight="500" font-family="Mitr, -apple-system, sans-serif">${escapeXml(text)}</text>
          </g>
        `);
      }
    });

    customLinksLayer.innerHTML = parts.join('');
  }

  // ===================== FREE PAN & ZOOM / RECENTER =====================
  function updateViewportTransform() {
    if (isExportMode) return;
    zoomWrapper.style.transform = `translate(${panX}px, ${panY}px) scale(${currentZoom})`;
    if (zoomPercentEl) {
      zoomPercentEl.textContent = `${Math.round(currentZoom * 100)}%`;
    }
  }

  function applyZoom(scale, focalClientX = null, focalClientY = null) {
    const newZoom = Math.min(Math.max(scale, 0.25), 2.5);
    if (focalClientX !== null && focalClientY !== null) {
      const vpRect = viewport.getBoundingClientRect();
      const fx = focalClientX - vpRect.left;
      const fy = focalClientY - vpRect.top;
      const worldX = (fx - panX) / currentZoom;
      const worldY = (fy - panY) / currentZoom;
      currentZoom = newZoom;
      panX = fx - worldX * currentZoom;
      panY = fy - worldY * currentZoom;
    } else {
      const vpW = viewport.clientWidth;
      const vpH = viewport.clientHeight;
      const worldX = (vpW / 2 - panX) / currentZoom;
      const worldY = (vpH / 2 - panY) / currentZoom;
      currentZoom = newZoom;
      panX = vpW / 2 - worldX * currentZoom;
      panY = vpH / 2 - worldY * currentZoom;
    }
    updateViewportTransform();
  }

  function fitToViewport() {
    if (isExportMode) return;
    isFitMode = true;
    const vpW = viewport.clientWidth;
    const vpH = viewport.clientHeight;
    const stageW = 1920;
    const stageH = Math.max(1080, chartStage.offsetHeight);
    const scale = Math.min((vpW - 36) / stageW, (vpH - 36) / stageH, 1);
    currentZoom = Math.min(Math.max(scale, 0.25), 1.5);
    panX = Math.round((vpW - stageW * currentZoom) / 2);
    panY = Math.round(Math.max(16, (vpH - stageH * currentZoom) / 2));
    updateViewportTransform();
  }

  // ===================== MEMBER MODAL =====================
  function getTargetMember(target) {
    if (!target) return null;
    if (target.kind === 'president') return chartData.president;
    if (target.kind === 'executive') return chartData.executives[target.execIdx];
    if (target.kind === 'assistant') return chartData.executives[target.execIdx].children[target.subIdx];
    if (target.kind === 'deptMember') return chartData.departments[target.deptIdx].members[target.memIdx];
    return null;
  }

  function setModalStatus(status) {
    selectedModalStatus = status;
    document.querySelectorAll('#status-selector .status-opt').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.status === status);
    });
    if (status === 'vacant') {
      personFields.classList.add('hidden');
      vacantFields.classList.remove('hidden');
    } else {
      personFields.classList.remove('hidden');
      vacantFields.classList.add('hidden');
    }
  }

  function setModalAffiliation(aff) {
    selectedModalAffiliation = aff || '';
    document.querySelectorAll('#aff-selector .aff-opt').forEach((btn) => {
      btn.classList.toggle('selected', (btn.dataset.aff || '') === selectedModalAffiliation);
    });
  }

  function openMemberModal(target) {
    editingTarget = target;
    const member = getTargetMember(target);
    if (!member) return;

    memberModalTitle.textContent = 'แก้ไขข้อมูลตำแหน่ง';
    if (target.kind === 'president') {
      memberModalContext.textContent = 'ระดับสูงสุด • นายกสโมสรนักศึกษา';
    } else if (target.kind === 'executive') {
      memberModalContext.textContent = 'คณะกรรมการบริหารหลัก';
    } else if (target.kind === 'assistant') {
      const parent = chartData.executives[target.execIdx];
      memberModalContext.textContent = `ตำแหน่งผู้ช่วยภายใต้: ${parent.position}`;
    } else if (target.kind === 'deptMember') {
      const dept = chartData.departments[target.deptIdx];
      memberModalContext.textContent = `สังกัด: ${dept.name}`;
    }

    inputPosition.value = member.position || '';
    inputName.value = member.name || '';
    inputMajor.value = member.major || '';
    inputYear.value = member.year || '';
    inputVacantNote.value = member.vacantNote || 'รอเปิดรับสมัคร / สรรหา';
    inputVacantBadge.value = member.vacantBadge || '';
    setModalStatus(member.status || 'confirmed');
    setModalAffiliation(member.affiliation || '');

    pendingPhotoDataUrl = member.photo || '';
    renderPhotoPreview(pendingPhotoDataUrl);
    const c = member.contact || {};
    inputContactPhone.value = c.phone || '';
    inputContactLine.value = c.line || '';
    inputContactIg.value = c.ig || '';
    inputContactFb.value = c.fb || '';
    inputContactNote.value = c.note || '';

    // Show/hide extra controls
    btnAddSubExec.classList.toggle('hidden', target.kind !== 'executive');
    const canDelete = target.kind === 'assistant' || target.kind === 'deptMember';
    btnDeleteMember.classList.toggle('hidden', !canDelete);

    memberModal.classList.remove('hidden');
    if (member.status !== 'vacant') {
      setTimeout(() => inputName.focus(), 40);
    }
  }

  function closeMemberModal() {
    memberModal.classList.add('hidden');
    editingTarget = null;
  }

  // ===================== CONTACT QUICK VIEWER =====================
  function openContactModal(target) {
    viewingContactTarget = target;
    const member = getTargetMember(target);
    if (!member) return;

    const displayName = member.name && member.name.trim() ? member.name.trim() : '(ยังไม่ระบุชื่อ)';
    contactViewName.textContent = displayName;
    const subParts = [member.position || ''];
    const meta = formatMeta(member);
    if (meta) subParts.push(meta);
    if (member.affiliation && AFFILIATION_LABELS[member.affiliation]) {
      subParts.push(`สังกัด: ${AFFILIATION_LABELS[member.affiliation]}`);
    }
    contactViewSub.textContent = subParts.filter(Boolean).join(' • ');

    if (member.photo) {
      contactViewAvatar.innerHTML = `<img src="${member.photo}" alt="${displayName}" />`;
    } else {
      contactViewAvatar.textContent = displayName.slice(0, 1);
    }

    const c = member.contact || {};
    const fields = [
      { label: 'เบอร์โทรศัพท์', val: c.phone },
      { label: 'LINE ID', val: c.line },
      { label: 'Instagram', val: c.ig },
      { label: 'Facebook', val: c.fb },
      { label: 'หมายเหตุ / อื่นๆ', val: c.note }
    ].filter((f) => f.val && f.val.trim());

    contactViewList.innerHTML = '';
    if (fields.length === 0) {
      contactViewList.innerHTML = '<div class="empty-state-msg">ยังไม่ได้เพิ่มข้อมูลการติดต่อ</div>';
    } else {
      fields.forEach((f) => {
        const row = document.createElement('div');
        row.className = 'contact-row-item';
        const left = document.createElement('div');
        left.innerHTML = `<div class="contact-row-label">${f.label}</div><div class="contact-row-val"></div>`;
        left.querySelector('.contact-row-val').textContent = f.val.trim();
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'copy-mini-btn';
        copyBtn.textContent = 'คัดลอก';
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(f.val.trim()).then(() => {
            showToast(`คัดลอก ${f.label} แล้ว`);
          }).catch(() => {});
        });
        row.appendChild(left);
        row.appendChild(copyBtn);
        contactViewList.appendChild(row);
      });
    }

    contactModal.classList.remove('hidden');
  }

  function closeContactModal() {
    contactModal.classList.add('hidden');
    viewingContactTarget = null;
  }

  // ===================== RELATIONSHIP LINK MODE & MODALS =====================
  function setLinkMode(active) {
    isLinkMode = active;
    linkSourceId = null;
    document.body.classList.toggle('link-mode-active', active);
    if (btnLinkMode) btnLinkMode.classList.toggle('active', active);
    if (linkModeBanner) linkModeBanner.classList.toggle('hidden', !active);
    if (linkModeText) {
      linkModeText.textContent = 'โหมดเพิ่ม/ลดเส้นโครงสร้าง: คลิกการ์ดผู้บริหาร → คลิกกล่องฝ่าย (สีทอง) เพื่อเพิ่ม/ลดเส้นเชื่อม หรือคลิกที่เส้นที่มีอยู่เพื่อลบ';
    }
    if (active && !showCustomLinks) {
      showCustomLinks = true;
      if (btnToggleLinksView) btnToggleLinksView.classList.add('active');
    }
    renderChart();
  }

  async function handleLinkDeptClick(deptIdx) {
    const dept = chartData.departments[deptIdx];
    const exec = (chartData.executives || []).find((e) => e.id === linkSourceId);
    if (!dept || !exec) {
      showToast('เส้นโครงสร้างไปยังฝ่ายต้องเริ่มจากแถวผู้บริหาร (อุปนายก / เลขาฯ / เหรัญญิก)');
      return;
    }
    if (!Array.isArray(dept.parentExecIds)) dept.parentExecIds = [];
    const idx = dept.parentExecIds.indexOf(exec.id);
    if (idx >= 0) {
      dept.parentExecIds.splice(idx, 1);
      showToast(`ลบเส้นเชื่อม ${exec.name || exec.position} → ${dept.name} แล้ว`);
    } else {
      dept.parentExecIds.push(exec.id);
      showToast(`เพิ่มเส้นเชื่อม ${exec.name || exec.position} → ${dept.name} แล้ว`);
    }
    renderChart();
    await persistData(true);
  }

  function handleLinkCardClick(memberId) {
    if (!linkSourceId) {
      linkSourceId = memberId;
      const info = findMemberById(memberId);
      const isExec = (chartData.executives || []).some((e) => e.id === memberId);
      if (linkModeText) {
        linkModeText.textContent = isExec
          ? `เลือกผู้บริหาร "${info ? info.label : memberId}" แล้ว → คลิกกล่องฝ่ายสีทองเพื่อเพิ่ม/ลดเส้นโครงสร้าง (หรือคลิกการ์ดอื่นเพื่อเชื่อมเส้นโค้ง)`
          : `เลือกต้นทางแล้ว: "${info ? info.label : memberId}" → คลิกการ์ดปลายทางเพื่อสร้างเส้นเชื่อม`;
      }
      renderChart();
      return;
    }

    if (linkSourceId === memberId) {
      linkSourceId = null;
      if (linkModeText) {
        linkModeText.textContent = 'โหมดเพิ่ม/ลดเส้นโครงสร้าง: คลิกการ์ดผู้บริหาร → คลิกกล่องฝ่าย (สีทอง) เพื่อเพิ่ม/ลดเส้นเชื่อม หรือคลิกที่เส้นที่มีอยู่เพื่อลบ';
      }
      renderChart();
      return;
    }

    const fromId = linkSourceId;
    const toId = memberId;
    linkSourceId = null;
    renderChart();
    openLinkModal(null, { fromId, toId });
  }

  function setLinkModalColor(color) {
    selectedLinkColor = color;
    document.querySelectorAll('#link-color-picker .color-swatch').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.color === color);
    });
  }

  function setLinkModalStyle(style) {
    selectedLinkStyle = style;
    document.querySelectorAll('#link-style-picker .style-opt').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.style === style);
    });
  }

  function openLinkModal(linkId, pair = null) {
    editingLinkId = linkId;
    pendingLinkPair = pair;

    if (linkId) {
      const existing = (chartData.customLinks || []).find((l) => l.id === linkId);
      if (!existing) return;
      const a = findMemberById(existing.fromId);
      const b = findMemberById(existing.toId);
      linkModalTitle.textContent = 'แก้ไขเส้นความสัมพันธ์';
      linkModalPair.textContent = `${a ? a.label : existing.fromId} ⇄ ${b ? b.label : existing.toId}`;
      inputLinkLabel.value = existing.label || '';
      setLinkModalColor(existing.color || '#facc15');
      setLinkModalStyle(existing.style || 'dashed');
      btnDeleteLink.classList.remove('hidden');
    } else if (pair) {
      const a = findMemberById(pair.fromId);
      const b = findMemberById(pair.toId);
      linkModalTitle.textContent = 'สร้างเส้นความสัมพันธ์ใหม่';
      linkModalPair.textContent = `${a ? a.label : pair.fromId} ⇄ ${b ? b.label : pair.toId}`;
      inputLinkLabel.value = '';
      setLinkModalColor('#facc15');
      setLinkModalStyle('dashed');
      btnDeleteLink.classList.add('hidden');
    }

    linkModal.classList.remove('hidden');
    setTimeout(() => inputLinkLabel.focus(), 40);
  }

  function closeLinkModal() {
    linkModal.classList.add('hidden');
    editingLinkId = null;
    pendingLinkPair = null;
  }

  function renderManageLinksModal() {
    ensureChartMeta(chartData);
    manageLinksList.innerHTML = '';

    if (chartData.customLinks.length === 0) {
      manageLinksList.innerHTML = '<div class="empty-state-msg">ยังไม่มีเส้นความสัมพันธ์ที่เพิ่มเอง — กดปุ่ม "+ ลากเส้นเชื่อมใหม่" เพื่อเชื่อมการ์ด 2 ใบได้เลย</div>';
    } else {
      chartData.customLinks.forEach((link) => {
        const a = findMemberById(link.fromId);
        const b = findMemberById(link.toId);
        const item = document.createElement('div');
        item.className = 'manage-link-item';

        const info = document.createElement('div');
        info.className = 'manage-link-info';
        info.innerHTML = `<span class="manage-link-dot" style="background:${link.color || '#facc15'}"></span><div><div class="manage-link-title"></div><div class="manage-link-sub"></div></div>`;
        info.querySelector('.manage-link-title').textContent = `${a ? a.label : link.fromId} ⇄ ${b ? b.label : link.toId}`;
        info.querySelector('.manage-link-sub').textContent = `${link.label || 'ไม่มีคำอธิบาย'} • ${link.style === 'solid' ? 'เส้นทึบ' : 'เส้นประ'}`;

        const actions = document.createElement('div');
        actions.className = 'manage-link-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-ghost btn-sm';
        editBtn.textContent = 'แก้ไข';
        editBtn.addEventListener('click', () => {
          closeManageLinksModal();
          openLinkModal(link.id);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger btn-sm';
        delBtn.textContent = 'ลบ';
        delBtn.addEventListener('click', async () => {
          chartData.customLinks = chartData.customLinks.filter((l) => l.id !== link.id);
          renderChart();
          renderManageLinksModal();
          await persistData();
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        item.appendChild(info);
        item.appendChild(actions);
        manageLinksList.appendChild(item);
      });
    }

    const hiddenCount = chartData.hiddenStructuralKeys.length;
    hiddenStructuralBar.classList.toggle('hidden', hiddenCount === 0);
    hiddenStructuralText.textContent = `ซ่อนเส้นโครงสร้างไว้ ${hiddenCount} เส้น`;
  }

  function openManageLinksModal() {
    renderManageLinksModal();
    manageLinksModal.classList.remove('hidden');
  }

  function closeManageLinksModal() {
    manageLinksModal.classList.add('hidden');
  }

  // ===================== DEPT MODAL =====================
  function renderDeptParentsChecklist(selectedIds) {
    if (!deptParentsList) return;
    const sel = new Set(selectedIds || []);
    deptParentsList.innerHTML = '';
    (chartData.executives || []).forEach((exec) => {
      const lbl = document.createElement('label');
      lbl.className = 'dept-parent-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = exec.id;
      cb.checked = sel.has(exec.id);
      const span = document.createElement('span');
      span.textContent = `${exec.position}${exec.name ? ` (${exec.name})` : ''}`;
      lbl.appendChild(cb);
      lbl.appendChild(span);
      deptParentsList.appendChild(lbl);
    });
  }

  function openDeptModal(deptIdx) {
    editingDeptIdx = deptIdx;
    const defaultCenterId = chartData.executives[Math.floor(chartData.executives.length / 2)]?.id;
    if (deptIdx === null) {
      deptModalTitle.textContent = 'เพิ่มฝ่ายใหม่';
      inputDeptName.value = '';
      if (inputDeptNameEn) inputDeptNameEn.value = '';
      if (inputDeptDesc) inputDeptDesc.value = '';
      renderDeptParentsChecklist(defaultCenterId ? [defaultCenterId] : []);
      deptExistingActions.classList.add('hidden');
      btnDeleteDept.classList.add('hidden');
    } else {
      const dept = chartData.departments[deptIdx];
      deptModalTitle.textContent = 'จัดการฝ่าย';
      inputDeptName.value = dept.name || '';
      if (inputDeptNameEn) inputDeptNameEn.value = dept.nameEn || '';
      if (inputDeptDesc) inputDeptDesc.value = dept.description || '';
      renderDeptParentsChecklist(dept.parentExecIds || []);
      deptExistingActions.classList.remove('hidden');
      btnDeleteDept.classList.remove('hidden');
    }
    deptModal.classList.remove('hidden');
    setTimeout(() => inputDeptName.focus(), 40);
  }

  function closeDeptModal() {
    deptModal.classList.add('hidden');
    editingDeptIdx = null;
  }

  function addMemberToDepartment(deptIdx) {
    const dept = chartData.departments[deptIdx];
    const newMember = {
      id: uid('mem'),
      position: dept.members.length === 0 ? 'ประธานฝ่าย' : 'รองประธานฝ่าย',
      name: '',
      major: '',
      year: '',
      status: 'vacant',
      vacantNote: 'รอเปิดรับสมัคร / สรรหา'
    };
    dept.members.push(newMember);
    renderChart();
    persistData(true);
    openMemberModal({ kind: 'deptMember', deptIdx, memIdx: dept.members.length - 1 });
  }

  // ===================== HEADER MODAL =====================
  function openHeaderModal() {
    inputChartTitle.value = chartData.title || '';
    inputChartSubtitle.value = chartData.subtitle || '';
    headerModal.classList.remove('hidden');
    setTimeout(() => inputChartTitle.focus(), 40);
  }

  function closeHeaderModal() {
    headerModal.classList.add('hidden');
  }

  // ===================== EVENT BINDINGS =====================
  function bindEvents() {
    // Status summary filter pills
    document.querySelectorAll('#status-summary .stat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        activeFilter = activeFilter === filter ? null : filter;
        document.querySelectorAll('#status-summary .stat-pill').forEach((b) => {
          b.classList.toggle('active', b.dataset.filter === activeFilter);
        });
        renderChart();
      });
    });

    // Search
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim();
      searchClear.classList.toggle('hidden', !searchQuery);
      renderChart();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClear.classList.add('hidden');
      renderChart();
    });

    // Zoom controls & Recenter
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      isFitMode = false;
      applyZoom(currentZoom - 0.12);
    });
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      isFitMode = false;
      applyZoom(currentZoom + 0.12);
    });
    zoomFitBtn.addEventListener('click', () => {
      fitToViewport();
      showToast('จัดกึ่งกลางแผนผังแล้ว', 1400);
    });

    // Free Pan & Zoom on Viewport (Mouse drag + Wheel zoom + Touch pan/pinch)
    viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0 && e.button !== 1) return;
      if (e.target.closest('button, input')) return;
      isPanning = true;
      didDragPan = false;
      panStartX = e.clientX;
      panStartY = e.clientY;
      panOriginX = panX;
      panOriginY = panY;
      viewport.classList.add('is-panning');
      hideHoverPhoto();
      hideDeptHover();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isPanning) return;
      const dx = e.clientX - panStartX;
      const dy = e.clientY - panStartY;
      if (Math.hypot(dx, dy) > 4) {
        didDragPan = true;
        isFitMode = false;
      }
      panX = panOriginX + dx;
      panY = panOriginY + dy;
      updateViewportTransform();
    });

    window.addEventListener('mouseup', () => {
      if (!isPanning) return;
      isPanning = false;
      viewport.classList.remove('is-panning');
      if (didDragPan) {
        setTimeout(() => { didDragPan = false; }, 30);
      }
    });

    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      isFitMode = false;
      hideHoverPhoto();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      applyZoom(currentZoom * factor, e.clientX, e.clientY);
    }, { passive: false });

    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isPanning = true;
        didDragPan = false;
        panStartX = e.touches[0].clientX;
        panStartY = e.touches[0].clientY;
        panOriginX = panX;
        panOriginY = panY;
      } else if (e.touches.length === 2) {
        isPanning = false;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom = currentZoom;
      }
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && isPanning) {
        const dx = e.touches[0].clientX - panStartX;
        const dy = e.touches[0].clientY - panStartY;
        if (Math.hypot(dx, dy) > 5) {
          didDragPan = true;
          isFitMode = false;
        }
        panX = panOriginX + dx;
        panY = panOriginY + dy;
        updateViewportTransform();
      } else if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        isFitMode = false;
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        applyZoom(pinchStartZoom * (dist / pinchStartDist), midX, midY);
      }
    }, { passive: false });

    viewport.addEventListener('touchend', () => {
      isPanning = false;
      pinchStartDist = 0;
      if (didDragPan) {
        setTimeout(() => { didDragPan = false; }, 50);
      }
    });

    // Background Picker Dropdown & Presets
    if (btnBgPicker && bgMenu) {
      btnBgPicker.addEventListener('click', (e) => {
        e.stopPropagation();
        moreMenu.classList.add('hidden');
        bgMenu.classList.toggle('hidden');
      });
      bgMenu.addEventListener('click', (e) => e.stopPropagation());
    }

    document.querySelectorAll('#bg-preset-grid .bg-preset-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        ensureChartMeta(chartData);
        chartData.background = { value: btn.dataset.bg, image: '' };
        applyBackground();
        drawConnectors();
        await persistData(true);
      });
    });

    if (inputBgColor) {
      inputBgColor.addEventListener('input', () => {
        ensureChartMeta(chartData);
        chartData.background = { value: inputBgColor.value, image: '' };
        applyBackground();
        drawConnectors();
      });
      inputBgColor.addEventListener('change', () => persistData(true));
    }

    const btnPickBgImage = document.getElementById('btn-pick-bg-image');
    if (btnPickBgImage && inputBgImage) {
      btnPickBgImage.addEventListener('click', () => inputBgImage.click());
      inputBgImage.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = async () => {
            const maxW = 1920;
            const scale = Math.min(1, maxW / img.width);
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            ensureChartMeta(chartData);
            chartData.background.image = c.toDataURL('image/jpeg', 0.82);
            applyBackground();
            drawConnectors();
            await persistData();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
        inputBgImage.value = '';
      });
    }

    if (btnClearBgImage) {
      btnClearBgImage.addEventListener('click', async () => {
        ensureChartMeta(chartData);
        chartData.background.image = '';
        applyBackground();
        drawConnectors();
        await persistData();
      });
    }

    // Affiliation filter pills
    document.querySelectorAll('#aff-filter-pills .aff-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aff = btn.dataset.aff;
        activeAffFilter = activeAffFilter === aff && aff !== 'all' ? 'all' : aff;
        document.querySelectorAll('#aff-filter-pills .aff-pill').forEach((b) => {
          b.classList.toggle('active', b.dataset.aff === activeAffFilter);
        });
        renderChart();
      });
    });

    // Major filter pills
    document.querySelectorAll('#major-filter-pills .aff-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const maj = btn.dataset.major;
        activeMajorFilter = activeMajorFilter === maj && maj !== 'all' ? 'all' : maj;
        document.querySelectorAll('#major-filter-pills .aff-pill').forEach((b) => {
          b.classList.toggle('active', b.dataset.major === activeMajorFilter);
        });
        renderChart();
      });
    });

    // Toggle affiliation view (show/hide badges on cards)
    if (btnToggleAffView) {
      btnToggleAffView.addEventListener('click', () => {
        showAffiliationView = !showAffiliationView;
        btnToggleAffView.classList.toggle('active', showAffiliationView);
        renderChart();
      });
    }

    // Toggle custom links view
    if (btnToggleLinksView) {
      btnToggleLinksView.addEventListener('click', () => {
        showCustomLinks = !showCustomLinks;
        btnToggleLinksView.classList.toggle('active', showCustomLinks);
        renderChart();
      });
    }

    // Toggle photos view
    if (btnTogglePhotoView) {
      btnTogglePhotoView.addEventListener('click', () => {
        showPhotos = !showPhotos;
        btnTogglePhotoView.classList.toggle('active', showPhotos);
        renderChart();
      });
    }

    // Link Mode button & banner exit
    if (btnLinkMode) {
      btnLinkMode.addEventListener('click', () => setLinkMode(!isLinkMode));
    }
    const btnExitLinkMode = document.getElementById('btn-exit-link-mode');
    if (btnExitLinkMode) {
      btnExitLinkMode.addEventListener('click', () => setLinkMode(false));
    }
    if (btnManageLinks) {
      btnManageLinks.addEventListener('click', openManageLinksModal);
    }

    // Click on structural lines in link mode to hide/remove them
    connectorLayer.addEventListener('click', async (e) => {
      if (!isLinkMode) return;
      const target = e.target.closest('.structural-hit');
      if (!target) return;
      const key = target.dataset.structKey;
      if (!key) return;
      ensureChartMeta(chartData);

      if (key.startsWith('deptLink:')) {
        const [, execId, deptId] = key.split(':');
        const dept = (chartData.departments || []).find((d) => d.id === deptId);
        if (dept && Array.isArray(dept.parentExecIds)) {
          dept.parentExecIds = dept.parentExecIds.filter((id) => id !== execId);
          renderChart();
          await persistData(true);
          showToast(`ลบเส้นเชื่อมโครงสร้างไปยัง ${dept.name} แล้ว`);
        }
        return;
      }

      if (!chartData.hiddenStructuralKeys.includes(key)) {
        chartData.hiddenStructuralKeys.push(key);
        renderChart();
        await persistData(true);
        showToast('ซ่อนเส้นโครงสร้างแล้ว (กู้คืนได้ใน "จัดการเส้น")');
      }
    });

    // Click on custom link line or label pill to edit/delete
    if (customLinksLayer) {
      customLinksLayer.addEventListener('click', (e) => {
        const hit = e.target.closest('[data-link-id]');
        if (!hit) return;
        const linkId = hit.dataset.linkId;
        if (linkId) openLinkModal(linkId);
      });
    }

    // Photo upload -> opens Interactive Circular Cropper Modal
    if (btnPickPhoto && inputPhotoFile) {
      btnPickPhoto.addEventListener('click', () => inputPhotoFile.click());
      inputPhotoFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        openCropModal(file);
        inputPhotoFile.value = '';
      });
    }
    if (btnRemovePhoto) {
      btnRemovePhoto.addEventListener('click', () => {
        pendingPhotoDataUrl = '';
        renderPhotoPreview('');
      });
    }

    // Cropper interactive controls (mouse + touch drag + zoom slider + wheel)
    if (cropStage && cropZoomRange) {
      cropZoomRange.addEventListener('input', () => {
        cropScale = parseFloat(cropZoomRange.value) || 1;
        cropZoomVal.textContent = `${Math.round(cropScale * 100)}%`;
        drawCropCanvas();
      });

      cropStage.addEventListener('wheel', (e) => {
        e.preventDefault();
        const next = Math.min(Math.max(cropScale + (e.deltaY < 0 ? 0.12 : -0.12), 1), 3.5);
        cropScale = next;
        cropZoomRange.value = String(next);
        cropZoomVal.textContent = `${Math.round(cropScale * 100)}%`;
        drawCropCanvas();
      }, { passive: false });

      const startCropDrag = (x, y) => {
        cropDragging = true;
        cropDragStartX = x;
        cropDragStartY = y;
        cropDragOriginX = cropOffsetX;
        cropDragOriginY = cropOffsetY;
      };
      const moveCropDrag = (x, y) => {
        if (!cropDragging) return;
        cropOffsetX = cropDragOriginX + (x - cropDragStartX);
        cropOffsetY = cropDragOriginY + (y - cropDragStartY);
        drawCropCanvas();
      };

      cropStage.addEventListener('mousedown', (e) => startCropDrag(e.clientX, e.clientY));
      window.addEventListener('mousemove', (e) => moveCropDrag(e.clientX, e.clientY));
      window.addEventListener('mouseup', () => { cropDragging = false; });

      cropStage.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) startCropDrag(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      cropStage.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && cropDragging) {
          e.preventDefault();
          moveCropDrag(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: false });
      cropStage.addEventListener('touchend', () => { cropDragging = false; });

      document.getElementById('btn-confirm-crop').addEventListener('click', () => {
        pendingPhotoDataUrl = exportCroppedPhoto();
        renderPhotoPreview(pendingPhotoDataUrl);
        closeCropModal();
        showToast('ครอปรูปโปรไฟล์แล้ว (กด "บันทึก" เพื่อยืนยัน)');
      });
      document.getElementById('btn-cancel-crop').addEventListener('click', closeCropModal);
      document.getElementById('crop-modal-close').addEventListener('click', closeCropModal);
    }

    // Contact quick viewer buttons
    document.getElementById('contact-modal-close').addEventListener('click', closeContactModal);
    document.getElementById('btn-contact-close').addEventListener('click', closeContactModal);
    document.getElementById('btn-contact-to-edit').addEventListener('click', () => {
      const target = viewingContactTarget;
      closeContactModal();
      if (target) openMemberModal(target);
    });
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeContactModal();
    });

    // Link modal events
    document.querySelectorAll('#link-color-picker .color-swatch').forEach((btn) => {
      btn.addEventListener('click', () => setLinkModalColor(btn.dataset.color));
    });
    document.querySelectorAll('#link-style-picker .style-opt').forEach((btn) => {
      btn.addEventListener('click', () => setLinkModalStyle(btn.dataset.style));
    });
    linkForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      ensureChartMeta(chartData);
      const label = inputLinkLabel.value.trim();

      if (editingLinkId) {
        const existing = chartData.customLinks.find((l) => l.id === editingLinkId);
        if (existing) {
          existing.label = label;
          existing.color = selectedLinkColor;
          existing.style = selectedLinkStyle;
        }
      } else if (pendingLinkPair) {
        chartData.customLinks.push({
          id: uid('link'),
          fromId: pendingLinkPair.fromId,
          toId: pendingLinkPair.toId,
          color: selectedLinkColor,
          style: selectedLinkStyle,
          label
        });
      }

      closeLinkModal();
      renderChart();
      await persistData();
    });

    btnDeleteLink.addEventListener('click', async () => {
      if (!editingLinkId) return;
      chartData.customLinks = (chartData.customLinks || []).filter((l) => l.id !== editingLinkId);
      closeLinkModal();
      renderChart();
      await persistData();
    });
    document.getElementById('link-modal-close').addEventListener('click', closeLinkModal);
    document.getElementById('btn-cancel-link').addEventListener('click', closeLinkModal);
    linkModal.addEventListener('click', (e) => {
      if (e.target === linkModal) closeLinkModal();
    });

    // Manage Links modal events
    document.getElementById('manage-links-close').addEventListener('click', closeManageLinksModal);
    document.getElementById('btn-manage-links-done').addEventListener('click', closeManageLinksModal);
    document.getElementById('btn-start-add-link').addEventListener('click', () => {
      closeManageLinksModal();
      setLinkMode(true);
    });
    document.getElementById('btn-restore-structural').addEventListener('click', async () => {
      chartData.hiddenStructuralKeys = [];
      renderChart();
      renderManageLinksModal();
      await persistData();
      showToast('กู้คืนเส้นโครงสร้างทั้งหมดแล้ว');
    });
    manageLinksModal.addEventListener('click', (e) => {
      if (e.target === manageLinksModal) closeManageLinksModal();
    });

    // Add dept
    document.getElementById('btn-add-dept').addEventListener('click', () => openDeptModal(null));

    // Export PNG (Electron native capture OR iPad/Web html-to-image fallback)
    document.getElementById('btn-export-png').addEventListener('click', async () => {
      if (window.smoAPI && window.smoAPI.exportPNG) {
        showToast('กำลังสร้างไฟล์ภาพ PNG ความละเอียดสูง...', 4000);
        const res = await window.smoAPI.exportPNG({
          data: chartData,
          showAffiliationView,
          showCustomLinks,
          showPhotos,
          width: 1920,
          height: Math.max(1080, chartStage.offsetHeight)
        });
        if (res && res.ok) {
          showToast(`บันทึกภาพสำเร็จ (${res.width}×${res.height} px)`, 3500);
        } else if (res && !res.canceled) {
          showToast(`เกิดข้อผิดพลาด: ${res.error || 'ไม่สามารถบันทึกภาพได้'}`, 4000);
        }
        return;
      }

      // iPad / Capacitor / Browser PNG Export via bundled html-to-image
      if (window.htmlToImage && typeof window.htmlToImage.toBlob === 'function') {
        showToast('กำลังสร้างไฟล์ภาพ PNG สำหรับ iPad...', 4000);
        const prevTransform = zoomWrapper.style.transform;
        const prevW = zoomWrapper.style.width;
        const prevH = zoomWrapper.style.height;
        const prevFilter = activeFilter;
        const prevAffFilter = activeAffFilter;
        const prevMajorFilter = activeMajorFilter;
        const prevSearch = searchQuery;
        try {
          activeFilter = null;
          activeAffFilter = 'all';
          activeMajorFilter = 'all';
          searchQuery = '';
          document.body.classList.add('export-mode');
          zoomWrapper.style.transform = 'none';
          zoomWrapper.style.width = '1920px';
          zoomWrapper.style.height = 'auto';
          renderChart();
          drawConnectors();
          await new Promise((r) => setTimeout(r, 150));

          const blob = await window.htmlToImage.toBlob(chartStage, {
            width: 1920,
            height: Math.max(1080, chartStage.scrollHeight),
            pixelRatio: 2,
            backgroundColor: '#f5f5f7'
          });
          if (!blob) throw new Error('สร้างไฟล์ภาพไม่สำเร็จ');

          const filename = `แผนผังทีมเลือกตั้ง-สโมสรนักศึกษา-${new Date().toISOString().slice(0, 10)}.png`;
          const file = new File([blob], filename, { type: 'image/png' });

          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'แผนผังทีมเลือกตั้ง สโมสรนักศึกษา' });
            showToast('เปิดหน้าต่างแชร์ / บันทึกภาพแล้ว');
          } else {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
            showToast('ดาวน์โหลดภาพ PNG เรียบร้อยแล้ว');
          }
        } catch (err) {
          if (err && err.name !== 'AbortError') {
            showToast(`ไม่สามารถบันทึกภาพได้: ${err.message || err}`, 4000);
          }
        } finally {
          document.body.classList.remove('export-mode');
          activeFilter = prevFilter;
          activeAffFilter = prevAffFilter;
          activeMajorFilter = prevMajorFilter;
          searchQuery = prevSearch;
          zoomWrapper.style.transform = prevTransform;
          zoomWrapper.style.width = prevW;
          zoomWrapper.style.height = prevH;
          renderChart();
          fitToViewport();
          drawConnectors();
        }
      } else {
        showToast('ไม่พบโมดูลสร้างภาพ PNG');
      }
    });

    // Home / Launch Screen controls
    if (btnBackHome) {
      btnBackHome.addEventListener('click', showHomeScreen);
    }
    const btnHomeNew = document.getElementById('btn-home-new');
    if (btnHomeNew) {
      btnHomeNew.addEventListener('click', () => openNewChartModal('blank'));
    }
    const btnHomeImport = document.getElementById('btn-home-import');
    if (btnHomeImport) {
      btnHomeImport.addEventListener('click', () => {
        document.getElementById('btn-import-json').click();
      });
    }
    const btnHomeContinue = document.getElementById('btn-home-continue');
    if (btnHomeContinue) {
      btnHomeContinue.addEventListener('click', () => openEditorForPlan(workspaceData.activePlanId));
    }
    const btnHomeExportAll = document.getElementById('btn-home-export-all');
    if (btnHomeExportAll) {
      btnHomeExportAll.addEventListener('click', () => {
        document.getElementById('btn-export-json').click();
      });
    }

    document.querySelectorAll('#home-tabs .home-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeHomeTab = tab.dataset.tab || 'recents';
        document.querySelectorAll('#home-tabs .home-tab').forEach((t) => {
          t.classList.toggle('active', t.dataset.tab === activeHomeTab);
        });
        renderHomeGrid();
      });
    });

    if (homeSearchInput) {
      homeSearchInput.addEventListener('input', () => {
        homeSearchQuery = homeSearchInput.value || '';
        renderHomeGrid();
      });
    }

    // New Chart Modal events
    document.querySelectorAll('#template-pick-grid .tpl-pick-card').forEach((card) => {
      card.addEventListener('click', () => setNewChartTemplate(card.dataset.tpl));
    });
    if (newChartForm) {
      newChartForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = inputNewChartName.value.trim();
        if (!name || !workspaceData) return;
        const newId = uid('plan');
        workspaceData.plans.push({
          id: newId,
          name,
          updatedAt: new Date().toISOString(),
          data: getTemplateDataByKey(selectedNewTemplate)
        });
        closeNewChartModal();
        openEditorForPlan(newId);
        await persistData(true);
        showToast(`สร้างผัง "${name}" เรียบร้อยแล้ว`);
      });
      document.getElementById('new-chart-close').addEventListener('click', closeNewChartModal);
      document.getElementById('btn-cancel-new-chart').addEventListener('click', closeNewChartModal);
      newChartModal.addEventListener('click', (e) => {
        if (e.target === newChartModal) closeNewChartModal();
      });
    }

    // Plan Switcher dropdown & Multi-Plan actions
    if (btnPlanSwitcher && planMenu) {
      btnPlanSwitcher.addEventListener('click', (e) => {
        e.stopPropagation();
        moreMenu.classList.add('hidden');
        if (bgMenu) bgMenu.classList.add('hidden');
        planMenu.classList.toggle('hidden');
      });
      planMenu.addEventListener('click', (e) => e.stopPropagation());
    }

    const btnPlanDup = document.getElementById('btn-plan-duplicate');
    const btnPlanNewDef = document.getElementById('btn-plan-new-default');
    const btnPlanRename = document.getElementById('btn-plan-rename');
    const btnPlanDelete = document.getElementById('btn-plan-delete');

    if (btnPlanDup) btnPlanDup.addEventListener('click', () => { planMenu.classList.add('hidden'); openPlanModal('duplicate'); });
    if (btnPlanNewDef) btnPlanNewDef.addEventListener('click', () => { planMenu.classList.add('hidden'); openPlanModal('new-default'); });
    if (btnPlanRename) btnPlanRename.addEventListener('click', () => { planMenu.classList.add('hidden'); openPlanModal('rename'); });
    if (btnPlanDelete) {
      btnPlanDelete.addEventListener('click', async () => {
        planMenu.classList.add('hidden');
        if (!workspaceData || workspaceData.plans.length <= 1) {
          showToast('ต้องมีอย่างน้อย 1 แพลน ไม่สามารถลบแพลนสุดท้ายได้');
          return;
        }
        const active = getActivePlan();
        const ok = window.confirm(`ต้องการลบแพลน "${active.name}" ใช่หรือไม่?`);
        if (!ok) return;
        workspaceData.plans = workspaceData.plans.filter((p) => p.id !== active.id);
        workspaceData.activePlanId = workspaceData.plans[0].id;
        syncActiveChartRef();
        renderChart();
        fitToViewport();
        await persistData(true);
        showToast(`ลบแพลน "${active.name}" แล้ว`);
      });
    }

    if (planForm) {
      planForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = inputPlanName.value.trim();
        if (!name || !workspaceData) return;

        if (planModalMode === 'rename') {
          const active = getActivePlan();
          if (active) active.name = name;
          showToast(`เปลี่ยนชื่อแพลนเป็น "${name}" แล้ว`);
        } else if (planModalMode === 'duplicate') {
          const newId = uid('plan');
          workspaceData.plans.push({
            id: newId,
            name,
            data: ensureChartMeta(deepClone(chartData))
          });
          workspaceData.activePlanId = newId;
          showToast(`สร้างแพลน "${name}" (คัดลอก) แล้ว`);
        } else {
          const newId = uid('plan');
          workspaceData.plans.push({
            id: newId,
            name,
            data: ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA))
          });
          workspaceData.activePlanId = newId;
          showToast(`สร้างแพลนใหม่ "${name}" แล้ว`);
        }

        closePlanModal();
        syncActiveChartRef();
        renderChart();
        fitToViewport();
        await persistData(true);
      });
      document.getElementById('plan-modal-close').addEventListener('click', closePlanModal);
      document.getElementById('btn-cancel-plan').addEventListener('click', closePlanModal);
      planModal.addEventListener('click', (e) => {
        if (e.target === planModal) closePlanModal();
      });
    }

    // Dropdown menu
    moreMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (bgMenu) bgMenu.classList.add('hidden');
      if (planMenu) planMenu.classList.add('hidden');
      moreMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      moreMenu.classList.add('hidden');
      if (bgMenu) bgMenu.classList.add('hidden');
      if (planMenu) planMenu.classList.add('hidden');
    });

    // Export JSON (saves entire multi-plan workspace)
    document.getElementById('btn-export-json').addEventListener('click', async () => {
      const payload = workspaceData || chartData;
      if (window.smoAPI && window.smoAPI.exportJSON) {
        const res = await window.smoAPI.exportJSON(payload);
        if (res && res.ok) showToast('สำรองไฟล์ข้อมูล JSON (ทุกแพลน) เรียบร้อยแล้ว');
        return;
      }
      const filename = `smo-election-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const file = new File([blob], filename, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'สำรองข้อมูลแผนผัง' });
          showToast('แชร์ / บันทึกไฟล์สำรอง JSON แล้ว');
          return;
        } catch (_) {}
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('ดาวน์โหลดไฟล์สำรอง JSON เรียบร้อยแล้ว');
    });

    // Import JSON (supports both single-plan and multi-plan JSON)
    const applyImportedJson = async (parsed) => {
      if (parsed && parsed.version === 2 && Array.isArray(parsed.plans) && parsed.plans.length > 0) {
        workspaceData = normalizeWorkspace(parsed);
        syncActiveChartRef();
        openEditorForPlan(workspaceData.activePlanId);
        await persistData(true);
        showToast(`นำเข้าข้อมูลครบ ${workspaceData.plans.length} ผังเรียบร้อยแล้ว`);
      } else if (parsed && parsed.president) {
        const newId = uid('plan');
        workspaceData.plans.push({
          id: newId,
          name: parsed.title || `ผังที่นำเข้า ${workspaceData.plans.length + 1}`,
          updatedAt: new Date().toISOString(),
          data: ensureChartMeta(parsed)
        });
        openEditorForPlan(newId);
        await persistData(true);
        showToast('นำเข้าข้อมูลเป็นผังใหม่เรียบร้อยแล้ว');
      } else {
        showToast('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };

    const inputImportJsonFile = document.getElementById('input-import-json-file');
    if (inputImportJsonFile) {
      inputImportJsonFile.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          await applyImportedJson(JSON.parse(text));
        } catch (_) {
          showToast('ไม่สามารถอ่านไฟล์ JSON ได้');
        }
        inputImportJsonFile.value = '';
      });
    }

    document.getElementById('btn-import-json').addEventListener('click', async () => {
      if (window.smoAPI && window.smoAPI.importJSON) {
        const res = await window.smoAPI.importJSON();
        if (res && res.ok && res.data) {
          await applyImportedJson(res.data);
        } else if (res && !res.canceled) {
          showToast('ไฟล์ JSON ไม่ถูกต้อง');
        }
        return;
      }
      if (inputImportJsonFile) inputImportJsonFile.click();
    });

    // Reset default (current plan only)
    document.getElementById('btn-reset-default').addEventListener('click', async () => {
      const active = getActivePlan();
      const ok = window.confirm(`ต้องการรีเซ็ตแพลน "${active ? active.name : 'ปัจจุบัน'}" กลับเป็นค่าเริ่มต้นใช่หรือไม่?`);
      if (!ok) return;
      if (active) active.data = ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
      syncActiveChartRef();
      renderChart();
      await persistData(true);
      showToast('รีเซ็ตแพลนปัจจุบันเป็นค่าเริ่มต้นแล้ว');
    });

    // Member Modal status selector
    document.querySelectorAll('#status-selector .status-opt').forEach((btn) => {
      btn.addEventListener('click', () => setModalStatus(btn.dataset.status));
    });

    // Member Modal affiliation selector
    document.querySelectorAll('#aff-selector .aff-opt').forEach((btn) => {
      btn.addEventListener('click', () => setModalAffiliation(btn.dataset.aff));
    });

    // Quick chips for major & year
    document.querySelectorAll('.quick-chips .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const targetId = chip.parentElement.dataset.target;
        const inp = document.getElementById(targetId);
        if (inp) {
          inp.value = chip.dataset.val;
          inp.focus();
        }
      });
    });

    // Member form submit
    memberForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const member = getTargetMember(editingTarget);
      if (!member) return;

      member.position = inputPosition.value.trim() || 'ตำแหน่ง';
      member.status = selectedModalStatus;
      if (selectedModalStatus === 'vacant') {
        member.name = '';
        member.major = '';
        member.year = '';
        member.affiliation = '';
        member.photo = '';
        member.contact = {};
        member.vacantNote = inputVacantNote.value.trim() || 'รอเปิดรับสมัคร / สรรหา';
        member.vacantBadge = inputVacantBadge.value.trim();
      } else {
        member.name = inputName.value.trim();
        member.major = inputMajor.value.trim();
        member.year = inputYear.value.trim();
        member.affiliation = selectedModalAffiliation;
        member.photo = pendingPhotoDataUrl || '';
        member.contact = {
          phone: inputContactPhone.value.trim(),
          line: inputContactLine.value.trim(),
          ig: inputContactIg.value.trim(),
          fb: inputContactFb.value.trim(),
          note: inputContactNote.value.trim()
        };
        member.vacantBadge = '';
      }

      closeMemberModal();
      renderChart();
      await persistData();
    });

    // Add assistant under executive
    btnAddSubExec.addEventListener('click', async () => {
      if (!editingTarget || editingTarget.kind !== 'executive') return;
      const exec = chartData.executives[editingTarget.execIdx];
      if (!exec.children) exec.children = [];
      exec.children.push({
        id: uid('sub'),
        position: `ผู้ช่วย${exec.position}`,
        name: '',
        major: '',
        year: '',
        status: 'vacant',
        vacantNote: 'รอเปิดรับสมัคร / สรรหา',
        vacantBadge: ''
      });
      const newSubIdx = exec.children.length - 1;
      const execIdx = editingTarget.execIdx;
      closeMemberModal();
      renderChart();
      await persistData(true);
      openMemberModal({ kind: 'assistant', execIdx, subIdx: newSubIdx });
    });

    // Delete member
    btnDeleteMember.addEventListener('click', async () => {
      if (!editingTarget) return;
      if (editingTarget.kind === 'assistant') {
        chartData.executives[editingTarget.execIdx].children.splice(editingTarget.subIdx, 1);
      } else if (editingTarget.kind === 'deptMember') {
        chartData.departments[editingTarget.deptIdx].members.splice(editingTarget.memIdx, 1);
      }
      closeMemberModal();
      renderChart();
      await persistData();
    });

    document.getElementById('member-modal-close').addEventListener('click', closeMemberModal);
    document.getElementById('btn-cancel-member').addEventListener('click', closeMemberModal);
    memberModal.addEventListener('click', (e) => {
      if (e.target === memberModal) closeMemberModal();
    });

    // Dept modal events
    deptForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = inputDeptName.value.trim();
      if (!name) return;
      const nameEn = inputDeptNameEn ? inputDeptNameEn.value.trim() : '';
      const description = inputDeptDesc ? inputDeptDesc.value.trim() : '';

      const selectedParentIds = Array.from(deptParentsList.querySelectorAll('input[type="checkbox"]:checked'))
        .map((cb) => cb.value);

      if (editingDeptIdx === null) {
        chartData.departments.push({
          id: uid('dept'),
          name,
          nameEn,
          description,
          parentExecIds: selectedParentIds,
          members: [
            { id: uid('mem'), position: 'ประธานฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' },
            { id: uid('mem'), position: 'รองประธานฝ่าย', name: '', major: '', year: '', status: 'vacant', vacantNote: 'รอเปิดรับสมัคร / สรรหา' }
          ]
        });
      } else {
        chartData.departments[editingDeptIdx].name = name;
        chartData.departments[editingDeptIdx].nameEn = nameEn;
        chartData.departments[editingDeptIdx].description = description;
        chartData.departments[editingDeptIdx].parentExecIds = selectedParentIds;
      }

      closeDeptModal();
      renderChart();
      await persistData();
    });

    document.getElementById('btn-dept-add-member').addEventListener('click', () => {
      if (editingDeptIdx === null) return;
      const idx = editingDeptIdx;
      closeDeptModal();
      addMemberToDepartment(idx);
    });

    document.getElementById('btn-dept-move-left').addEventListener('click', async () => {
      if (editingDeptIdx === null || editingDeptIdx <= 0) return;
      const arr = chartData.departments;
      [arr[editingDeptIdx - 1], arr[editingDeptIdx]] = [arr[editingDeptIdx], arr[editingDeptIdx - 1]];
      editingDeptIdx--;
      renderChart();
      await persistData(true);
    });

    document.getElementById('btn-dept-move-right').addEventListener('click', async () => {
      if (editingDeptIdx === null || editingDeptIdx >= chartData.departments.length - 1) return;
      const arr = chartData.departments;
      [arr[editingDeptIdx + 1], arr[editingDeptIdx]] = [arr[editingDeptIdx], arr[editingDeptIdx + 1]];
      editingDeptIdx++;
      renderChart();
      await persistData(true);
    });

    btnDeleteDept.addEventListener('click', async () => {
      if (editingDeptIdx === null) return;
      const dept = chartData.departments[editingDeptIdx];
      const ok = window.confirm(`ต้องการลบ "${dept.name}" และตำแหน่งทั้งหมดในฝ่ายนี้ใช่หรือไม่?`);
      if (!ok) return;
      chartData.departments.splice(editingDeptIdx, 1);
      closeDeptModal();
      renderChart();
      await persistData();
    });

    document.getElementById('dept-modal-close').addEventListener('click', closeDeptModal);
    document.getElementById('btn-cancel-dept').addEventListener('click', closeDeptModal);
    deptModal.addEventListener('click', (e) => {
      if (e.target === deptModal) closeDeptModal();
    });

    // Header modal events
    headerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      chartData.title = inputChartTitle.value.trim();
      chartData.subtitle = inputChartSubtitle.value.trim();
      closeHeaderModal();
      renderChart();
      await persistData();
    });

    document.getElementById('header-modal-close').addEventListener('click', closeHeaderModal);
    document.getElementById('btn-cancel-header').addEventListener('click', closeHeaderModal);
    headerModal.addEventListener('click', (e) => {
      if (e.target === headerModal) closeHeaderModal();
    });

    // Apple HIG Keyboard Shortcuts (Cmd/Ctrl+F, Cmd/Ctrl+0, Cmd/Ctrl+±, Escape)
    document.addEventListener('keydown', (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }
      if (mod && e.key === '0') {
        e.preventDefault();
        fitToViewport();
        showToast('จัดกึ่งกลางแผนผังแล้ว', 1200);
        return;
      }
      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        isFitMode = false;
        applyZoom(currentZoom + 0.12);
        return;
      }
      if (mod && e.key === '-') {
        e.preventDefault();
        isFitMode = false;
        applyZoom(currentZoom - 0.12);
        return;
      }
      if (e.key === 'Escape') {
        closeMemberModal();
        closeDeptModal();
        closeHeaderModal();
        closeContactModal();
        closeLinkModal();
        closeManageLinksModal();
        closeCropModal();
        closePlanModal();
        closeNewChartModal();
        moreMenu.classList.add('hidden');
        if (bgMenu) bgMenu.classList.add('hidden');
        if (planMenu) planMenu.classList.add('hidden');
        if (isLinkMode) setLinkMode(false);
      }
    });

    // Resize listener
    window.addEventListener('resize', () => {
      if (isFitMode) fitToViewport();
      requestAnimationFrame(drawConnectors);
    });
  }

  // Export mode hooks for Electron offscreen capture
  window.__renderForExport = (data, opts = {}) => {
    document.body.classList.add('export-mode');
    showAffiliationView = opts.showAffiliationView !== undefined ? Boolean(opts.showAffiliationView) : true;
    showCustomLinks = opts.showCustomLinks !== undefined ? Boolean(opts.showCustomLinks) : true;
    showPhotos = opts.showPhotos !== undefined ? Boolean(opts.showPhotos) : true;
    chartData = ensureChartMeta(data);
    renderChart();
  };

  window.__redrawConnectors = () => {
    drawConnectors();
  };

  // Init
  async function init() {
    if (isExportMode) {
      document.body.classList.add('export-mode');
      window.__exportReady = (async () => {
        let payload = null;
        if (window.smoAPI && window.smoAPI.getExportPayload) {
          try {
            payload = await window.smoAPI.getExportPayload();
          } catch (_) {}
        }
        if (payload && payload.data) {
          showAffiliationView = payload.showAffiliationView !== undefined ? Boolean(payload.showAffiliationView) : true;
          showCustomLinks = payload.showCustomLinks !== undefined ? Boolean(payload.showCustomLinks) : true;
          showPhotos = payload.showPhotos !== undefined ? Boolean(payload.showPhotos) : true;
          chartData = ensureChartMeta(payload.data);
        } else {
          chartData = ensureChartMeta(deepClone(window.DEFAULT_CHART_DATA));
        }
        renderChart();
        drawConnectors();
      })();
      return;
    }

    workspaceData = await loadInitialData();
    syncActiveChartRef();
    bindEvents();
    renderChart(true);
    fitToViewport();
    drawConnectors();
    // Show Apple Preview-inspired Start Screen on launch
    renderHomeGrid();
  }

  init();
})();
