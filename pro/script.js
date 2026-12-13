(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Workspace Tabs, Playhead Progress & Master Timeline Sync
     -------------------------------------------------------------------------- */
  const playheadFill = document.getElementById('scroll-playhead-fill');
  const scrollTimecode = document.getElementById('scroll-timecode');
  const masterTcDisplay = document.getElementById('master-tc-display');
  const masterPlayhead = document.getElementById('master-playhead');
  const wsTabs = Array.from(document.querySelectorAll('.ws-tab'));
  const trackedSections = Array.from(document.querySelectorAll('main section[data-timecode]'));

  const updateScrollState = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (playheadFill) {
      playheadFill.style.width = `${progress.toFixed(2)}%`;
    }

    if (masterPlayhead) {
      masterPlayhead.style.left = `calc(44px + (100% - 44px) * ${(progress / 100).toFixed(4)})`;
    }

    const probeY = scrollTop + window.innerHeight * 0.28;
    let activeSection = trackedSections[0];

    for (const sec of trackedSections) {
      if (sec.offsetTop <= probeY) {
        activeSection = sec;
      }
    }

    const tc = activeSection ? activeSection.dataset.timecode || '00:00:01:00' : '00:00:01:00';
    if (scrollTimecode) scrollTimecode.textContent = tc;
    if (masterTcDisplay) masterTcDisplay.textContent = tc;

    const activeId = activeSection ? activeSection.id : 'top';
    wsTabs.forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.section === activeId);
    });
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });
  updateScrollState();

  /* --------------------------------------------------------------------------
     2. Premiere Pro Workspace Customization (Presets, Theme, Density, Resizer, Drag-Swap)
     -------------------------------------------------------------------------- */
  const prQuadGrid = document.getElementById('pr-quad-grid');
  const prPanels = Array.from(document.querySelectorAll('.pr-panel'));
  const customizeBtn = document.getElementById('customize-btn');
  const customizePopover = document.getElementById('customize-popover');
  const customizeClose = document.getElementById('customize-close');
  const toggleSafeMargins = document.getElementById('toggle-safe-margins');
  const safeMarginsOverlay = document.getElementById('safe-margins-overlay');
  const resetEditsBtn = document.getElementById('reset-edits-btn');
  const colResizer = document.getElementById('col-resizer');

  const STORAGE_KEY = 'vinay_pr_workspace_v1';
  const defaultOrder = ['source', 'program', 'bin', 'timeline'];

  const loadPrefs = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const savePrefs = (patch) => {
    const next = { ...loadPrefs(), ...patch };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    return next;
  };

  const applyPanelOrder = (order) => {
    if (!prQuadGrid || !Array.isArray(order) || order.length !== 4) return;
    order.forEach((id) => {
      const panel = prQuadGrid.querySelector(`.pr-panel[data-panel-id="${id}"]`);
      if (panel) prQuadGrid.appendChild(panel);
    });
  };

  const applySavedWorkspace = () => {
    const prefs = loadPrefs();
    const studioMode = prefs.studioMode || 'premiere';
    if (studioMode !== 'premiere') {
      document.body.dataset.studio = studioMode;
    } else {
      delete document.body.dataset.studio;
    }

    const modeMeta = {
      premiere: {
        hint: '4-Pane Editing Workspace',
        source: 'Source: Story_01',
        program: 'Program: Fig. 01 — The maker',
        bin: 'Project: Vinay_Portfolio',
        timeline: 'Timeline: Portfolio_Sequence'
      },
      'after-effects': {
        hint: 'After Effects Composition & Layer Keyframes',
        source: 'Composition: Story_Comp_26',
        program: 'Effect Controls: Fig. 01',
        bin: 'Project & Effects',
        timeline: 'Timeline: Comp_Layers (Keyframes)'
      },
      davinci: {
        hint: 'DaVinci Resolve — Hero · About · My Work · Behind the Strategy · Skills · Contact',
        source: 'Master Viewer: Story_01',
        program: 'Color & Scopes: Fig. 01',
        bin: 'Media Pool: Vinay_Portfolio',
        timeline: 'Cut / Edit Timeline'
      },
      custom: {
        hint: 'Custom Layout — Drag Headers & Splitters',
        source: 'Source: Story_01',
        program: 'Program: Fig. 01 — The maker',
        bin: 'Project: Vinay_Portfolio',
        timeline: 'Timeline: Portfolio_Sequence'
      }
    };

    const m = modeMeta[studioMode] || modeMeta.premiere;
    const suiteHintEl = document.getElementById('suite-hint');
    const tabSourceEl = document.getElementById('tab-label-source');
    const tabProgramEl = document.getElementById('tab-label-program');
    const tabBinEl = document.getElementById('tab-label-bin');
    const tabTimelineEl = document.getElementById('tab-label-timeline');
    if (suiteHintEl) suiteHintEl.textContent = m.hint;
    if (tabSourceEl) tabSourceEl.textContent = m.source;
    if (tabProgramEl) tabProgramEl.textContent = m.program;
    if (tabBinEl) tabBinEl.textContent = m.bin;
    if (tabTimelineEl) tabTimelineEl.textContent = m.timeline;

    document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
      const active = btn.dataset.studioMode === studioMode;
      btn.classList.toggle('is-active', active);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', String(active));
      }
    });

    if (prefs.accent && prefs.accent !== 'default') {
      document.body.dataset.accent = prefs.accent;
    } else {
      delete document.body.dataset.accent;
    }
    if (prefs.fontPack && prefs.fontPack !== 'sfpro') {
      document.body.dataset.fontPack = prefs.fontPack;
    } else {
      delete document.body.dataset.fontPack;
    }
    if (prefs.density && prefs.density !== 'standard') {
      document.body.dataset.density = prefs.density;
    } else {
      delete document.body.dataset.density;
    }
    if (prQuadGrid) {
      if (prefs.preset && prefs.preset !== 'editing') {
        prQuadGrid.dataset.preset = prefs.preset;
      } else {
        delete prQuadGrid.dataset.preset;
      }
      if (prefs.colSplit) {
        prQuadGrid.style.setProperty('--col-split', prefs.colSplit);
      }
      if (prefs.order) applyPanelOrder(prefs.order);
    }
    if (typeof prefs.safeMargins === 'boolean' && toggleSafeMargins && safeMarginsOverlay) {
      toggleSafeMargins.checked = prefs.safeMargins;
      safeMarginsOverlay.style.display = prefs.safeMargins ? '' : 'none';
    }

    document.querySelectorAll('[data-theme-accent]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeAccent === (prefs.accent || 'default'));
    });
    document.querySelectorAll('[data-font-pack]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontPack === (prefs.fontPack || 'sfpro'));
    });
    document.querySelectorAll('[data-density]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.density === (prefs.density || 'standard'));
    });
    document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.studioMode || 'premiere';
      savePrefs({ studioMode: mode });
      applySavedWorkspace();
      if (mode === 'custom' && customizePopover && customizeBtn) {
        customizePopover.hidden = false;
        customizeBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.querySelectorAll('.dv-page-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dv-page-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
    });
  });

  document.querySelectorAll('[data-layout-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.layoutPreset === (prefs.preset || 'editing'));
    });
  };

  applySavedWorkspace();

  if (customizeBtn && customizePopover) {
    customizeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = customizePopover.hidden;
      customizePopover.hidden = !willOpen;
      customizeBtn.setAttribute('aria-expanded', String(willOpen));
    });

    if (customizeClose) {
      customizeClose.addEventListener('click', () => {
        customizePopover.hidden = true;
        customizeBtn.setAttribute('aria-expanded', 'false');
      });
    }

    document.addEventListener('click', (e) => {
      if (!customizePopover.hidden && !customizePopover.contains(e.target) && e.target !== customizeBtn) {
        customizePopover.hidden = true;
        customizeBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.studioMode || 'premiere';
      savePrefs({ studioMode: mode });
      applySavedWorkspace();
      if (mode === 'custom' && customizePopover && customizeBtn) {
        customizePopover.hidden = false;
        customizeBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.querySelectorAll('.dv-page-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dv-page-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
    });
  });

  document.querySelectorAll('[data-layout-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.layoutPreset;
      if (preset === 'reset') {
        if (prQuadGrid) {
          prQuadGrid.style.removeProperty('--col-split');
          delete prQuadGrid.dataset.preset;
          applyPanelOrder(defaultOrder);
        }
        savePrefs({ preset: 'editing', colSplit: null, order: defaultOrder });
      } else {
        if (prQuadGrid) {
          prQuadGrid.style.removeProperty('--col-split');
        }
        savePrefs({ preset, colSplit: null });
      }
      applySavedWorkspace();
    });
  });

  document.querySelectorAll('[data-theme-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      savePrefs({ accent: btn.dataset.themeAccent });
      applySavedWorkspace();
    });
  });

  document.querySelectorAll('[data-font-pack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      savePrefs({ fontPack: btn.dataset.fontPack });
      applySavedWorkspace();
    });
  });

  document.querySelectorAll('[data-density]').forEach((btn) => {
    btn.addEventListener('click', () => {
      savePrefs({ density: btn.dataset.density });
      applySavedWorkspace();
    });
  });

  if (toggleSafeMargins && safeMarginsOverlay) {
    toggleSafeMargins.addEventListener('change', () => {
      const checked = toggleSafeMargins.checked;
      safeMarginsOverlay.style.display = checked ? '' : 'none';
      savePrefs({ safeMargins: checked });
    });
  }

  // Draggable Column Splitter inside 4-Quadrant Grid
  if (colResizer && prQuadGrid) {
    let resizing = false;
    colResizer.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      resizing = true;
      colResizer.classList.add('is-resizing');
    });
    window.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      const rect = prQuadGrid.getBoundingClientRect();
      const pct = Math.min(72, Math.max(30, ((e.clientX - rect.left) / rect.width) * 100));
      const splitVal = `${pct.toFixed(1)}%`;
      prQuadGrid.style.setProperty('--col-split', splitVal);
    });
    window.addEventListener('pointerup', () => {
      if (!resizing) return;
      resizing = false;
      colResizer.classList.remove('is-resizing');
      const currentSplit = prQuadGrid.style.getPropertyValue('--col-split');
      if (currentSplit) savePrefs({ colSplit: currentSplit });
    });
  }

  // Drag-and-Drop Panel Swapping via Panel Headers
  let draggedPanel = null;
  prPanels.forEach((panel) => {
    panel.addEventListener('pointerdown', () => {
      prPanels.forEach((p) => p.classList.remove('pr-panel-focused'));
      panel.classList.add('pr-panel-focused');
    });

    const header = panel.querySelector('.pr-panel-header[draggable="true"]');
    if (!header) return;

    header.addEventListener('dragstart', (e) => {
      draggedPanel = panel;
      panel.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', panel.dataset.panelId || '');
      }
    });

    header.addEventListener('dragend', () => {
      panel.classList.remove('is-dragging');
      prPanels.forEach((p) => p.classList.remove('is-drop-target'));
      draggedPanel = null;
    });

    panel.addEventListener('dragover', (e) => {
      if (!draggedPanel || draggedPanel === panel) return;
      e.preventDefault();
      panel.classList.add('is-drop-target');
    });

    panel.addEventListener('dragleave', () => {
      panel.classList.remove('is-drop-target');
    });

    panel.addEventListener('drop', (e) => {
      e.preventDefault();
      panel.classList.remove('is-drop-target');
      if (!draggedPanel || draggedPanel === panel || !prQuadGrid) return;

      const panelsNow = Array.from(prQuadGrid.querySelectorAll('.pr-panel'));
      const fromIdx = panelsNow.indexOf(draggedPanel);
      const toIdx = panelsNow.indexOf(panel);
      if (fromIdx < 0 || toIdx < 0) return;

      const nextIds = panelsNow.map((p) => p.dataset.panelId);
      [nextIds[fromIdx], nextIds[toIdx]] = [nextIds[toIdx], nextIds[fromIdx]];
      applyPanelOrder(nextIds);
      savePrefs({ order: nextIds });
    });
  });

  /* --------------------------------------------------------------------------
     2b. Working Premiere Pro Tools (Select V, Razor C, Pen P, Type T, Hand H)
     -------------------------------------------------------------------------- */
  const toolBtns = Array.from(document.querySelectorAll('.tool-btn[data-tool]'));
  const activeToolChip = document.getElementById('active-tool-chip');
  const penCanvas = document.getElementById('pen-draw-canvas');
  const penToolbar = document.getElementById('pen-toolbar');
  const penUndoBtn = document.getElementById('pen-undo-btn');
  const penClearBtn = document.getElementById('pen-clear-btn');
  const razorToolbar = document.getElementById('razor-toolbar');
  const razorClearBtn = document.getElementById('razor-clear-btn');
  const tComposerPanel = document.getElementById('t-composer-panel');
  const tSendForm = document.getElementById('t-send-form');
  const senderNameInput = document.getElementById('sender-name');
  const senderEmailInput = document.getElementById('sender-email');
  const senderMsgInput = document.getElementById('sender-message');
  const tSendBtn = document.getElementById('t-send-btn');
  const tFormStatus = document.getElementById('t-form-status');
  const storyCanvasStage = document.getElementById('story-canvas-stage');

  let currentTool = 'select';
  const toolLabels = {
    select: 'Tool: Select (V)',
    razor: 'Tool: Razor (C)',
    pen: 'Tool: Pen (P)',
    type: 'Tool: Type (T)',
    hand: 'Tool: Hand (H)'
  };

  // Pen Canvas State
  const penStrokes = [];
  let activeStroke = null;
  let penInk = '#60a5fa';

  const resizePenCanvas = () => {
    if (!penCanvas || !storyCanvasStage) return;
    const rect = storyCanvasStage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    penCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    penCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    redrawPenStrokes();
  };

  const redrawPenStrokes = () => {
    if (!penCanvas) return;
    const ctx = penCanvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, penCanvas.width, penCanvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;

    for (const stroke of penStrokes) {
      if (!stroke.points.length) continue;
      ctx.strokeStyle = stroke.color;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  };

  if (penCanvas) {
    resizePenCanvas();
    window.addEventListener('resize', resizePenCanvas);

    penCanvas.addEventListener('pointerdown', (e) => {
      if (currentTool !== 'pen') return;
      const rect = penCanvas.getBoundingClientRect();
      activeStroke = {
        color: penInk,
        points: [{ x: e.clientX - rect.left, y: e.clientY - rect.top }]
      };
      penStrokes.push(activeStroke);
      penCanvas.setPointerCapture(e.pointerId);
      redrawPenStrokes();
    });

    penCanvas.addEventListener('pointermove', (e) => {
      if (!activeStroke || currentTool !== 'pen') return;
      const rect = penCanvas.getBoundingClientRect();
      activeStroke.points.push({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      redrawPenStrokes();
    });

    const endStroke = () => { activeStroke = null; };
    penCanvas.addEventListener('pointerup', endStroke);
    penCanvas.addEventListener('pointercancel', endStroke);
  }

  document.querySelectorAll('[data-ink]').forEach((dot) => {
    dot.addEventListener('click', () => {
      penInk = dot.dataset.ink || '#60a5fa';
      document.querySelectorAll('[data-ink]').forEach((d) => d.classList.remove('is-active'));
      dot.classList.add('is-active');
    });
  });

  if (penUndoBtn) {
    penUndoBtn.addEventListener('click', () => {
      penStrokes.pop();
      redrawPenStrokes();
    });
  }

  if (penClearBtn) {
    penClearBtn.addEventListener('click', () => {
      penStrokes.length = 0;
      redrawPenStrokes();
    });
  }

  // Razor Tool Cuts on Timeline Clips
  document.querySelectorAll('.mt-clip, .clip-block').forEach((clip) => {
    clip.addEventListener('click', (e) => {
      if (currentTool !== 'razor') return;
      e.preventDefault();
      e.stopPropagation();
      const rect = clip.getBoundingClientRect();
      const pct = Math.min(95, Math.max(5, ((e.clientX - rect.left) / rect.width) * 100));
      const cut = document.createElement('span');
      cut.className = 'razor-cut-mark';
      cut.style.left = `${pct.toFixed(1)}%`;
      clip.appendChild(cut);
    });
  });

  if (razorClearBtn) {
    razorClearBtn.addEventListener('click', () => {
      document.querySelectorAll('.razor-cut-mark').forEach((m) => m.remove());
    });
  }

  // Hand Tool Panning
  let isPanning = false;
  let panStartY = 0;
  let panStartScrollY = 0;

  window.addEventListener('pointerdown', (e) => {
    if (currentTool !== 'hand') return;
    if (e.target.closest('button, a, input, textarea, label')) return;
    isPanning = true;
    panStartY = e.clientY;
    panStartScrollY = window.scrollY;
    document.body.classList.add('is-panning');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPanning) return;
    const dy = e.clientY - panStartY;
    window.scrollTo({ top: Math.max(0, panStartScrollY - dy * 1.25), behavior: 'auto' });
  });

  window.addEventListener('pointerup', () => {
    if (!isPanning) return;
    isPanning = false;
    document.body.classList.remove('is-panning');
  });

  // Type Tool & T Composer Panel
  if (storyCanvasStage) {
    storyCanvasStage.addEventListener('click', (e) => {
      if (currentTool !== 'type') return;
      if (e.target.closest('a, button')) return;
      if (tComposerPanel) {
        tComposerPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        tComposerPanel.classList.add('is-highlighted');
        if (senderNameInput) setTimeout(() => senderNameInput.focus(), 420);
      }
    });
  }

  const showFallbackStatus = (name, email, message, reason) => {
    if (!tFormStatus) return;
    const subject = encodeURIComponent(name ? `Portfolio Message from ${name}` : 'Portfolio Message for Vinay');
    const body = encodeURIComponent(`From: ${name || 'Visitor'} (${email || 'no email provided'})\n\n${message}`);
    const link = document.createElement('a');
    link.href = `mailto:vinaygarg2004@gmail.com?subject=${subject}&body=${body}`;
    link.textContent = 'vinaygarg2004@gmail.com';
    link.style.color = '#93c5fd';
    link.style.textDecoration = 'underline';
    tFormStatus.replaceChildren(
      document.createTextNode(`${reason} Send directly via `),
      link,
      document.createTextNode('.')
    );
  };

  if (tSendForm && tFormStatus) {
    tSendForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = senderNameInput ? senderNameInput.value.trim() : '';
      const email = senderEmailInput ? senderEmailInput.value.trim() : '';
      const message = senderMsgInput ? senderMsgInput.value.trim() : '';
      if (!name || !email || !message) {
        tFormStatus.textContent = 'Please fill in your name, email, and message.';
        return;
      }

      if (tSendBtn) tSendBtn.disabled = true;
      tFormStatus.textContent = 'Sending automatically to vinaygarg2004@gmail.com...';

      const payload = {
        name,
        email,
        message,
        channels: {
          email: 'vinaygarg2004@gmail.com',
          instagram: '@vgvines_',
          linkedin: 'in/vinay-garg-'
        }
      };

      try {
        let delivered = false;
        let usedFormSubmit = false;

        // 1. Try deployed serverless backend (/api/contact on Vercel or Netlify)
        if (window.location.protocol !== 'file:') {
          try {
            const apiRes = await fetch('/api/contact', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify(payload)
            });
            if (apiRes.ok) {
              const apiData = await apiRes.json().catch(() => ({}));
              if (apiData && apiData.ok !== false) {
                delivered = true;
              }
            }
          } catch {
            // Static host without /api/contact — continue to FormSubmit relay
          }
        }

        // 2. Fallback to FormSubmit AJAX relay (works on GitHub Pages / static hosts)
        if (!delivered && window.location.protocol !== 'file:') {
          usedFormSubmit = true;
          const fsRes = await fetch('https://formsubmit.co/ajax/vinaygarg2004@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              name,
              email,
              message,
              _replyto: email,
              _subject: `Portfolio Message from ${name}`,
              _template: 'table',
              LinkedIn: 'https://www.linkedin.com/in/vinay-garg-/',
              Instagram: 'https://www.instagram.com/vgvines_/?__pwa=1'
            })
          });
          const fsData = await fsRes.json().catch(() => ({}));
          if (fsRes.ok && fsData.success !== 'false' && fsData.success !== false) {
            delivered = true;
          }
        }

        if (delivered) {
          tFormStatus.textContent = usedFormSubmit
            ? 'Message sent to vinaygarg2004@gmail.com! (Note: First submission on a new domain requires clicking the one-time activation email.)'
            : 'Message sent directly to vinaygarg2004@gmail.com!';
          tSendForm.reset();
        } else if (window.location.protocol === 'file:') {
          showFallbackStatus(name, email, message, 'Local file preview cannot reach the backend.');
        } else {
          showFallbackStatus(name, email, message, 'Automatic relay unavailable right now.');
        }
      } catch {
        showFallbackStatus(name, email, message, 'Network error while sending.');
      } finally {
        if (tSendBtn) tSendBtn.disabled = false;
      }
    });
  }

  const selectTool = (toolName, triggerScroll = false) => {
    currentTool = toolName;
    document.body.dataset.activeTool = toolName;

    toolBtns.forEach((b) => {
      const match = b.dataset.tool === toolName;
      b.classList.toggle('is-selected', match);
      b.setAttribute('aria-pressed', String(match));
    });

    if (activeToolChip) {
      activeToolChip.textContent = toolLabels[toolName] || 'Tool: Select (V)';
    }

    if (penCanvas) penCanvas.classList.toggle('is-active', toolName === 'pen');
    if (penToolbar) penToolbar.hidden = toolName !== 'pen';
    if (razorToolbar) razorToolbar.hidden = toolName !== 'razor';

    if (toolName === 'pen') resizePenCanvas();

    if (toolName === 'type' && triggerScroll && tComposerPanel) {
      tComposerPanel.classList.add('is-highlighted');
      tComposerPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (senderNameInput) setTimeout(() => senderNameInput.focus(), 420);
    } else if (tComposerPanel && toolName !== 'type') {
      tComposerPanel.classList.remove('is-highlighted');
    }
  };

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectTool(btn.dataset.tool || 'select', true);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    const keyMap = { v: 'select', c: 'razor', p: 'pen', t: 'type', h: 'hand' };
    const mapped = keyMap[e.key.toLowerCase()];
    if (mapped) selectTool(mapped, mapped === 'type');
  });

  if (resetEditsBtn) {
    resetEditsBtn.addEventListener('click', () => {
      penStrokes.length = 0;
      redrawPenStrokes();
      document.querySelectorAll('.razor-cut-mark').forEach((m) => m.remove());
      selectTool('select', false);
    });
  }

  /* --------------------------------------------------------------------------
     2c. Hero Kinetic Typewriter Reveal ("Stop Scrolling")
     -------------------------------------------------------------------------- */
  const heroTypingLine = document.getElementById('hero-typing-line');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroTypingLine && !prefersReduced) {
    const fullPhrase = 'Stop Scrolling';
    heroTypingLine.textContent = '';
    let charIdx = 0;
    const typeNext = () => {
      if (charIdx <= fullPhrase.length) {
        heroTypingLine.textContent = fullPhrase.slice(0, charIdx);
        charIdx += 1;
        setTimeout(typeNext, charIdx === 1 ? 260 : 58);
      }
    };
    setTimeout(typeNext, 220);
  }

  /* --------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  const setDrawerOpen = (open) => {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    mobileDrawer.classList.toggle('is-open', open);
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const currentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    });
  }

  /* --------------------------------------------------------------------------
     4. Scroll Reveal Observer
     -------------------------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* --------------------------------------------------------------------------
     5. Premiere Pro Program Monitor & Interactive Timeline (#work)
     -------------------------------------------------------------------------- */
  const video = document.getElementById('work-video');
  const centerPlayBtn = document.getElementById('video-center-play');
  const transportPlayBtn = document.getElementById('transport-play');
  const transportPlaySvg = document.getElementById('transport-play-svg');
  const transportRestartBtn = document.getElementById('transport-restart');
  const transportScrubber = document.getElementById('transport-scrubber');
  const transportClock = document.getElementById('transport-clock');
  const nleTimecode = document.getElementById('nle-timecode');
  const transportMuteBtn = document.getElementById('transport-mute');
  const transportMuteSvg = document.getElementById('transport-mute-svg');
  const transportSpeedBtn = document.getElementById('transport-speed');
  const transportFullscreenBtn = document.getElementById('transport-fullscreen');
  const inspectorPlayCta = document.getElementById('inspector-play-cta');
  const inspectorPlayLabel = document.getElementById('inspector-play-label');
  const clipStatusPill = document.getElementById('clip-status-pill');
  const specDuration = document.getElementById('spec-duration');
  const specFormat = document.getElementById('spec-format');
  const specResolution = document.getElementById('spec-resolution');
  const programTabTitle = document.getElementById('program-tab-title');
  const inspectorClipIndex = document.getElementById('inspector-clip-index');
  const workActiveTitle = document.getElementById('work-active-title');
  const workActiveSubtitle = document.getElementById('work-active-subtitle');
  const timelineClipName = document.getElementById('timeline-clip-name');
  const timelineClipTag = document.getElementById('timeline-clip-tag');
  const rulerQ1Tc = document.getElementById('ruler-q1-tc');
  const rulerQ2Tc = document.getElementById('ruler-q2-tc');
  const rulerQ3Tc = document.getElementById('ruler-q3-tc');
  const rulerEndTc = document.getElementById('ruler-end-tc');
  const timelineTracksBody = document.getElementById('timeline-tracks-body');
  const timelinePlayhead = document.getElementById('timeline-playhead');
  const videoFrameShell = document.getElementById('video-frame-shell');
  const binItems = Array.from(document.querySelectorAll('.video-bin-item'));
  const jumpClipLinks = Array.from(document.querySelectorAll('[data-jump-clip]'));

  const formatMMSS = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const whole = Math.floor(seconds);
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatHHMMSS = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00:00';
    const whole = Math.floor(seconds);
    const hrs = Math.floor(whole / 3600);
    const mins = Math.floor((whole % 3600) / 60);
    const secs = whole % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (video) {
    const speeds = [1, 1.25, 0.75];
    let speedIndex = 0;
    let fallbackDuration = 57;

    const getDuration = () => (Number.isFinite(video.duration) && video.duration > 0 ? video.duration : fallbackDuration);

    const updateRulerMarks = (dur) => {
      if (rulerQ1Tc) rulerQ1Tc.textContent = formatMMSS(dur * 0.25);
      if (rulerQ2Tc) rulerQ2Tc.textContent = formatMMSS(dur * 0.5);
      if (rulerQ3Tc) rulerQ3Tc.textContent = formatMMSS(dur * 0.75);
      if (rulerEndTc) rulerEndTc.textContent = formatMMSS(dur);
    };

    const syncPlaybackUI = () => {
      const isPlaying = !video.paused && !video.ended;
      const cur = video.currentTime || 0;
      const dur = getDuration();
      const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

      if (centerPlayBtn) centerPlayBtn.classList.toggle('is-hidden', isPlaying);
      if (transportPlaySvg) {
        transportPlaySvg.innerHTML = isPlaying
          ? '<path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/>'
          : '<path d="M8 5v14l11-7z"/>';
      }
      if (inspectorPlayLabel) inspectorPlayLabel.textContent = isPlaying ? 'Pause Monitor' : 'Play in Monitor';

      if (clipStatusPill) {
        clipStatusPill.textContent = isPlaying ? 'PLAYING' : cur > 0 && !video.ended ? 'PAUSED' : 'READY';
        clipStatusPill.classList.toggle('is-playing', isPlaying);
      }

      if (transportScrubber) {
        transportScrubber.value = String(pct);
      }

      if (timelinePlayhead) {
        timelinePlayhead.style.left = `calc(48px + (100% - 48px) * ${(pct / 100).toFixed(4)})`;
      }

      const mmssCur = formatMMSS(cur);
      const mmssDur = formatMMSS(dur);
      if (transportClock) transportClock.textContent = `${mmssCur} / ${mmssDur}`;
      if (nleTimecode) nleTimecode.textContent = `${formatHHMMSS(cur)} / ${formatHHMMSS(dur)}`;
    };

    const loadClip = (item, autoPlay = false) => {
      if (!item) return;
      const {
        src,
        poster,
        title,
        subtitle,
        format,
        resolution,
        duration,
        orientation,
        filename,
        index
      } = item.dataset;

      video.pause();
      fallbackDuration = Number(duration) || 38;

      if (poster) {
        video.setAttribute('poster', poster);
      } else {
        video.removeAttribute('poster');
      }

      video.src = autoPlay ? src : `${src}#t=0.5`;
      video.setAttribute('aria-label', `${title} video`);
      video.playbackRate = speeds[speedIndex];
      video.load();

      if (videoFrameShell) {
        videoFrameShell.classList.toggle('is-landscape', orientation === 'landscape');
        videoFrameShell.classList.toggle('is-vertical', orientation !== 'landscape');
      }

      if (programTabTitle) programTabTitle.textContent = `Program: ${title}`;
      if (inspectorClipIndex) inspectorClipIndex.textContent = `CLIP ${index} · ACTIVE`;
      if (workActiveTitle) workActiveTitle.textContent = title;
      if (workActiveSubtitle) workActiveSubtitle.textContent = subtitle;
      if (specFormat) specFormat.textContent = format;
      if (specResolution) specResolution.textContent = resolution;
      if (specDuration) specDuration.textContent = formatMMSS(fallbackDuration);
      if (timelineClipName) timelineClipName.textContent = filename;
      if (timelineClipTag) timelineClipTag.textContent = title;

      updateRulerMarks(fallbackDuration);

      binItems.forEach((btn) => {
        const isCurrent = btn === item;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
        const tag = btn.querySelector('.bin-active-tag');
        if (tag) tag.textContent = isCurrent ? 'IN MONITOR' : 'LOAD CLIP';
      });

      syncPlaybackUI();

      if (autoPlay) {
        video.play().catch(() => {});
      }
    };

    binItems.forEach((item) => {
      item.addEventListener('click', () => loadClip(item, false));
    });

    jumpClipLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const targetId = link.dataset.jumpClip;
        const matchedBin = binItems.find((b) => b.dataset.clipId === targetId);
        if (matchedBin) loadClip(matchedBin, false);
      });
    });

    const togglePlay = () => {
      if (video.paused || video.ended) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    video.addEventListener('click', togglePlay);
    if (centerPlayBtn) centerPlayBtn.addEventListener('click', togglePlay);
    if (transportPlayBtn) transportPlayBtn.addEventListener('click', togglePlay);
    if (inspectorPlayCta) inspectorPlayCta.addEventListener('click', togglePlay);

    if (transportRestartBtn) {
      transportRestartBtn.addEventListener('click', () => {
        video.currentTime = 0;
        syncPlaybackUI();
      });
    }

    if (transportScrubber) {
      transportScrubber.addEventListener('input', (e) => {
        const pct = Number(e.target.value) / 100;
        video.currentTime = pct * getDuration();
        syncPlaybackUI();
      });
    }

    if (timelineTracksBody) {
      const seekFromPointer = (clientX) => {
        const rect = timelineTracksBody.getBoundingClientRect();
        const laneLeft = rect.left + 48;
        const laneWidth = Math.max(1, rect.width - 48);
        const ratio = Math.min(1, Math.max(0, (clientX - laneLeft) / laneWidth));
        video.currentTime = ratio * getDuration();
        syncPlaybackUI();
      };

      let isDraggingTimeline = false;
      timelineTracksBody.addEventListener('pointerdown', (e) => {
        isDraggingTimeline = true;
        seekFromPointer(e.clientX);
      });
      window.addEventListener('pointermove', (e) => {
        if (isDraggingTimeline) seekFromPointer(e.clientX);
      });
      window.addEventListener('pointerup', () => {
        isDraggingTimeline = false;
      });
    }

    if (transportMuteBtn && transportMuteSvg) {
      transportMuteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        transportMuteSvg.innerHTML = video.muted
          ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>'
          : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
      });
    }

    if (transportSpeedBtn) {
      transportSpeedBtn.addEventListener('click', () => {
        speedIndex = (speedIndex + 1) % speeds.length;
        const rate = speeds[speedIndex];
        video.playbackRate = rate;
        transportSpeedBtn.textContent = `${rate}×`;
      });
    }

    if (transportFullscreenBtn && videoFrameShell) {
      transportFullscreenBtn.addEventListener('click', () => {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else if (video.requestFullscreen) {
          video.requestFullscreen().catch(() => {});
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      });
    }

    video.addEventListener('loadedmetadata', () => {
      const dur = getDuration();
      const durStr = formatMMSS(dur);
      if (specDuration) specDuration.textContent = durStr;
      updateRulerMarks(dur);
      if (video.videoWidth > 0 && video.videoHeight > 0 && videoFrameShell) {
        const isWide = video.videoWidth >= video.videoHeight;
        videoFrameShell.classList.toggle('is-landscape', isWide);
        videoFrameShell.classList.toggle('is-vertical', !isWide);
      }
      syncPlaybackUI();
    });

    video.addEventListener('timeupdate', syncPlaybackUI);
    video.addEventListener('play', syncPlaybackUI);
    video.addEventListener('pause', syncPlaybackUI);
    video.addEventListener('ended', syncPlaybackUI);

    syncPlaybackUI();
  }
})();
