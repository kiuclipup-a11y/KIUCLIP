(function () {
      const html = document.documentElement;
      const themeBtn = document.getElementById('theme-toggle');
      const icon = document.getElementById('theme-icon');
      const label = document.getElementById('theme-label');

      try {
        const saved = localStorage.getItem('kiu-clip-theme');
        if (saved === 'light') html.classList.remove('dark');
        if (saved === 'dark') html.classList.add('dark');
      } catch (e) {}

      function syncThemeUI() {
        const isDark = html.classList.contains('dark');
        icon.textContent = isDark ? 'light_mode' : 'dark_mode';
        label.textContent = isDark ? 'Tema claro' : 'Tema oscuro';
      }

      if (themeBtn) {
        themeBtn.addEventListener('click', function () {
          html.classList.toggle('dark');
          try {
            localStorage.setItem('kiu-clip-theme', html.classList.contains('dark') ? 'dark' : 'light');
          } catch (e) {}
          syncThemeUI();
        });
      }
      syncThemeUI();

      // Navegación unificada dentro del mismo proyecto
      const viewInicio = document.getElementById('view-inicio');
      const viewMiMarca = document.getElementById('view-mi-marca');const viewEnDirecto = document.getElementById('view-en-directo');
      const viewClips = document.getElementById('view-clips');
      const viewPublicaciones = document.getElementById('view-publicaciones');
      const viewHistorialPub = document.getElementById('view-historial-publicaciones');
      const viewCalendario = document.getElementById('view-calendario');const viewConfiguracion = document.getElementById('view-configuracion');
      const viewPerfil = document.getElementById('view-perfil');
      const viewPlanes = document.getElementById('view-planes');
      const viewGanaKiu = document.getElementById('view-gana-kiu');
      const viewAdminKiu = document.getElementById('view-admin-kiu');
      const viewAyuda = document.getElementById('view-ayuda');
      const viewModule = document.getElementById('view-module');
      const moduleTitle = document.getElementById('module-title');
      const navButtons = document.querySelectorAll('.nav-item');

      function getCsrfToken() {
        var m = document.cookie.match(/(?:^|;\s*)kiu_csrf_v2=([^;]+)/);
        return m ? decodeURIComponent(m[1]) : '';
      }

      const titles = {
        'inicio': 'Centro de Captura',
        'mi-marca': 'Configurar Marca',
        'en-directo': 'En directo',
        'clips': 'Clips',
        'publicaciones': 'Publicaciones',
        'historial-publicaciones': 'Historial de Publicaciones',
        'calendario': 'Calendario',
        'configuracion': 'Configuración',
        'perfil': 'Perfil',
        'planes': 'Plan y suscripción',
        'ayuda': 'Ayuda y soporte',
        'gana-kiu': 'Gana con KIU',
        'admin-kiu': 'Admin KIU',
      };

      function switchView(viewId) {
        if (viewId !== 'clips') {
          document.querySelectorAll('#clips-grid .clip-video').forEach(function (v) { v.pause(); });
          document.querySelectorAll('#clips-grid .clip-play-icon').forEach(function (ic) { ic.textContent = 'play_circle'; });
          clipFolders.forEach(function (f) { f.clips.forEach(function (c) { c.playing = false; }); });
        }
        var appMain = document.querySelector('main');
        var appSlot = document.getElementById('app-views-slot');
        var isPub = viewId === 'publicaciones';
        if (appMain) {
          appMain.classList.toggle('overflow-y-auto', !isPub);
          appMain.classList.toggle('overflow-hidden', isPub);
        }
        if (appSlot) {
          appSlot.classList.toggle('flex-1', isPub);
          appSlot.classList.toggle('min-h-0', isPub);
        }
        var viewPub = document.getElementById('view-publicaciones');
        if (viewPub) { viewPub.classList.toggle('h-full', isPub); viewPub.classList.toggle('min-h-0', isPub); viewPub.classList.toggle('flex-1', isPub); }
        if (viewInicio) viewInicio.hidden = viewId !== 'inicio';
        if (viewMiMarca) viewMiMarca.hidden = viewId !== 'mi-marca';if (viewEnDirecto) viewEnDirecto.hidden = viewId !== 'en-directo';
        if (viewClips) viewClips.hidden = viewId !== 'clips';
        if (viewPublicaciones) viewPublicaciones.hidden = viewId !== 'publicaciones';
        if (viewHistorialPub) viewHistorialPub.hidden = viewId !== 'historial-publicaciones';
        if (viewCalendario) viewCalendario.hidden = viewId !== 'calendario';if (viewConfiguracion) viewConfiguracion.hidden = viewId !== 'configuracion';
        if (viewPerfil) viewPerfil.hidden = viewId !== 'perfil';
        if (viewPlanes) viewPlanes.hidden = viewId !== 'planes';
        if (viewGanaKiu) viewGanaKiu.hidden = viewId !== 'gana-kiu';
        if (viewAdminKiu) viewAdminKiu.hidden = viewId !== 'admin-kiu';
        if (viewAyuda) viewAyuda.hidden = viewId !== 'ayuda';
        if (viewModule) {
          viewModule.hidden = viewId === 'inicio' || viewId === 'mi-marca' || viewId === 'en-directo' || viewId === 'clips' || viewId === 'publicaciones' || viewId === 'historial-publicaciones' || viewId === 'calendario' || viewId === 'configuracion' || viewId === 'perfil' || viewId === 'planes' || viewId === 'gana-kiu' || viewId === 'admin-kiu' || viewId === 'ayuda';
          if (!viewModule.hidden && moduleTitle) {
            moduleTitle.textContent = titles[viewId] || viewId;
          }
        }
        const btnClip = document.getElementById('btn-access-clip');
        if (btnClip) {
          const isInicio = viewId === 'inicio';
          btnClip.className = isInicio
            ? 'nav-item inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity duration-state-change'
            : 'nav-item inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm border border-light-primary/60 dark:border-dark-primary/60 bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary hover:bg-light-primary/20 dark:hover:bg-dark-primary/20 transition-colors duration-state-change';
        }
        navButtons.forEach(function (btn) {
          if (btn.id === 'btn-access-clip' || btn.id === 'btn-nav-gana-kiu' || btn.id === 'btn-nav-admin-kiu') return;
          const isActive = btn.dataset.view === viewId;
          if (isActive) {
            btn.classList.add('bg-light-primary/15', 'dark:bg-dark-primary/15', 'text-light-primary', 'dark:text-dark-primary');
            btn.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          } else {
            btn.classList.remove('bg-light-primary/15', 'dark:bg-dark-primary/15', 'text-light-primary', 'dark:text-dark-primary');
            btn.classList.add('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          }
        });
        
        // Actualizar badge de plan en navbar cuando estamos en Publicaciones
        const navPlanBadge = document.getElementById('nav-plan-badge');
        if (viewId === 'publicaciones' && navPlanBadge) {
          const plan = window.__kiuCurrentPlan || 'kiu';
          const planNames = { kiu: 'Kiu', 'kiu_pro': 'Kiu Pro' };
          navPlanBadge.textContent = planNames[plan] || plan;
          navPlanBadge.className = 'font-label text-label-sm px-gutter-sm py-1 rounded-sm border border-light-primary/40 dark:border-dark-primary/40 bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary';
          navPlanBadge.hidden = false;
        } else if (navPlanBadge) {
          navPlanBadge.hidden = true;
        }

if (viewId === 'clips' && typeof loadAllClips === 'function') {
          loadAllClips();
        }
        if (viewId === 'publicaciones' && typeof loadPublications === 'function') {
          if (typeof loadAllClips === 'function') {
            loadAllClips().then(function () {
              loadPublications();
              if (typeof syncPubFolderSelect === 'function') syncPubFolderSelect();
            });
          } else {
            loadPublications();
          }
        }
        if (viewId === 'historial-publicaciones' && typeof loadPublications === 'function') {
          loadPublications();
        }
        if (viewId === 'calendario' && typeof loadCalendar === 'function') {
          loadCalendar();
        }
        if (viewId === 'configuracion' && typeof loadCfgSettings === 'function') {
          loadCfgSettings();
        }
        if (viewId === 'perfil') {
          fetch('/api/me')
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (data && window.__kiuApplyPerfilPreload) window.__kiuApplyPerfilPreload(data);
            })
            .catch(function () {});
        }
        if (viewId === 'planes') {
          fetch('/api/me')
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (data && window.__kiuApplyPlanesPreload) window.__kiuApplyPlanesPreload(data);
            })
            .catch(function () {});
        }
        if (viewId === 'gana-kiu') {
          fetch('/api/me/referral')
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
              if (data && window.__kiuApplyGanaPreload) window.__kiuApplyGanaPreload(data);
            })
            .catch(function () {});
        }
        if (viewId === 'admin-kiu') {
          if (typeof loadAdminPanel === 'function') loadAdminPanel();
          if (typeof loadAdminExpenses === 'function') loadAdminExpenses();
        }
      }

      document.querySelectorAll('[data-view]').forEach(function (el) {
        el.addEventListener('click', function () {
          switchView(el.dataset.view);
        });
      });

      // Menú móvil / sidebar slideout
      const mobileBtn = document.getElementById('mobile-menu-btn');
      const sidebar = document.getElementById('app-sidebar');
      const sidebarCollapseBtn = document.getElementById('sidebar-collapse-btn');
      if (mobileBtn && sidebar) {
        let sidebarCollapsed = window.innerWidth < 1024;
        function applySidebarState() {
          if (window.innerWidth < 1024) {
            sidebar.classList.toggle('hidden', sidebarCollapsed);
            sidebar.classList.toggle('flex', !sidebarCollapsed);
            sidebar.classList.toggle('fixed', !sidebarCollapsed);
            sidebar.classList.toggle('inset-y-0', !sidebarCollapsed);
            sidebar.classList.toggle('left-0', !sidebarCollapsed);
            sidebar.classList.toggle('z-50', !sidebarCollapsed);
            sidebar.style.marginLeft = '';
          } else {
            sidebar.classList.remove('hidden', 'fixed', 'inset-y-0', 'left-0', 'z-50');
            sidebar.classList.add('lg:flex');
            sidebar.style.marginLeft = sidebarCollapsed ? ('-' + sidebar.offsetWidth + 'px') : '0';
          }
          if (sidebarCollapseBtn) sidebarCollapseBtn.setAttribute('aria-expanded', String(!sidebarCollapsed));
          mobileBtn.setAttribute('aria-expanded', String(!sidebarCollapsed));
        }
        mobileBtn.addEventListener('click', function () {
          sidebarCollapsed = !sidebarCollapsed;
          applySidebarState();
        });
        if (sidebarCollapseBtn) {
          sidebarCollapseBtn.addEventListener('click', function () {
            sidebarCollapsed = true;
            applySidebarState();
          });
        }
        window.addEventListener('resize', applySidebarState);
        applySidebarState();
      }

      // Popovers de barra superior
      const notifBtn = document.getElementById('notifications-btn');
      const notifPop = document.getElementById('notifications-popover');
      const profBtn = document.getElementById('profile-btn');
      const profMenu = document.getElementById('profile-menu');

      function closePopovers() {
        if (notifPop) notifPop.hidden = true;
        if (profMenu) profMenu.hidden = true;
        if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
        if (profBtn) profBtn.setAttribute('aria-expanded', 'false');
      }

      if (notifBtn && notifPop) {
        notifBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          const wasHidden = notifPop.hidden;
          closePopovers();
          notifPop.hidden = !wasHidden;
          notifBtn.setAttribute('aria-expanded', String(wasHidden));
        });
      }

      if (profBtn && profMenu) {
        profBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          const wasHidden = profMenu.hidden;
          closePopovers();
          profMenu.hidden = !wasHidden;
          profBtn.setAttribute('aria-expanded', String(wasHidden));
        });
      }

      document.addEventListener('click', closePopovers);

      // Todas las fuentes se conectan mediante URL pública de una plataforma compatible.
      const selectedMode = 'URL LINK';
      const sourceUrlInput = document.getElementById('input-source-url');

      // Formulario Centro de Captura -> Tabla Estado de las fuentes
      const formCaptura = document.getElementById('form-centro-captura');
      const tableBody = document.getElementById('fuentes-tbody');
      const prodStatusText = document.getElementById('production-status-text');
      const step3 = document.getElementById('step-3');
      const line23 = document.getElementById('line-2-3');
      let fuentesCount = 0;
      let activeSessionId = null;
      let connectedSources = [];
      let nextSourceId = 1;
      const liveFeeds = [
        'https://lh3.googleusercontent.com/aida/ALJJyrAy8WjBhL_SEaRgq7p2N6_MTlWYYwUBuRp5zfB_GxYXhp2pWi5BXdZ6Hkvc_FjSlzupAXC94DpEptvzQ045Ip5rchr0jQC8cJZTTtJFlFWOJm8GRpkgZtkog4BS8_toJPLDfKUEzR_cDvREe2mV2aTIpQDZePayxwwbNc8MT_TkaEPP0HqMyEs5EMUOdtepBNJK1hhRzl72dIUtcp-iFbnFeocszLmWKsq9gAfcVJafu--sqbbMs_xogxmh',
        'https://lh3.googleusercontent.com/aida/ALJJyrDLIcMNovRvdYiFtkrIojINLlwGQ_TpS2IzZtEL65EOjiKdKHqcmKtAQut73FGgKi2Q97ondTPjdB5_p_xjXWm1Glpa58sP0TUJPHDFWK0QnwJi7F4aEUgwlBe6F8Qio_83iY-sbvyAOhTb_jZQPUVO36sk30zEu5uQFFF2hD_mE2pXCGgDBuqMjvyz-sIW-GuiI2bAzDze3iF5tp7GldJQI_4yWfNkVmmraUCYVWHQ_VVuEF9fjNKD-O8',
        'https://lh3.googleusercontent.com/aida/ALJJyrDHs-M1C83VYjbCDrQM_qRFbeBAdHEtbUjypwmNAZcOD9PAwmFMgL3lWaUALN9gTTi2yO7KYR_OTJEnKehUtUt_kwjdJ_ztGdbgaO3wzibFGUtV_hx97aE4nd_5V93VestoynAMyQbcGDi074uZQ7mL97xD7GIJtVYJcvC2-CG9B0ET4EmiJWWzznXYZQfNxqy1ApvDxetBtsGrHcetsYQ0ovLM8ZwPoGLv3h2gC7FySMSsq7_ghN-uTtw0'
      ];

      const btnConectarFuente = document.getElementById('btn-conectar-fuente');
      const liveSourceSelect = document.getElementById('live-source-select');
      const liveViewCountSelect = document.getElementById('live-view-count');
      const livePlayersGrid = document.getElementById('live-players-grid');
      const liveStatusBadge = document.getElementById('live-status-badge');
      const btnLiveResume = document.getElementById('btn-live-resume');
      const btnLivePause = document.getElementById('btn-live-pause');
      const btnLiveFinish = document.getElementById('btn-live-finish');
      const liveOutputQuality = document.getElementById('live-output-quality');

       let activePlan = new URLSearchParams(window.location.search).get('plan') === 'kiu_pro' ? 'kiu_pro' : 'kiu';
      const clipFolders = [];
      let selectedPlayerIdx = 0;
      let liveAudioTimer = null;
      const playerSlots = Array.from({ length: 6 }, function () {
        return { state: 'idle', sourceId: '', lastSourceId: '', quality: 'Captura 720/480', muted: false, volume: 80, sessionId: null };
      });
      let activeSessionsList = [];

      function syncPlanViewOptions() {
        if (!liveViewCountSelect) return;
        const maxViews = activePlan === 'kiu_pro' ? 6 : 3;
        const currentVal = Math.min(maxViews, Math.max(1, parseInt(liveViewCountSelect.value, 10) || 1));
        liveViewCountSelect.innerHTML = '';
        for (let i = 1; i <= maxViews; i += 1) {
          const opt = document.createElement('option');
          opt.value = String(i);
          opt.textContent = String(i);
          liveViewCountSelect.appendChild(opt);
        }
        liveViewCountSelect.value = String(currentVal);
        if (selectedPlayerIdx >= currentVal) selectedPlayerIdx = 0;
      }

      function updateLiveGridLayout(viewCount) {
        if (!livePlayersGrid) return;
        livePlayersGrid.classList.remove('grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3');
        livePlayersGrid.classList.add('grid-cols-1');
        if (viewCount === 2 || viewCount === 4) {
          livePlayersGrid.classList.add('md:grid-cols-2');
        } else if (viewCount === 3 || viewCount >= 5) {
          livePlayersGrid.classList.add('md:grid-cols-3');
        }
      }

      function updateLiveAudioBars() {
        if (!livePlayersGrid) return;
        const baseHeights = ['h-1.5', 'h-2', 'h-3', 'h-2.5', 'h-4', 'h-3'];
        const allHeights = ['h-1', 'h-1.5', 'h-2', 'h-2.5', 'h-3', 'h-3.5', 'h-4', 'h-5'];
        livePlayersGrid.querySelectorAll('.live-audio-bars').forEach(function (group) {
          const idx = Number(group.dataset.slot || 0);
          const slot = playerSlots[idx];
          const vol = slot && !slot.muted ? slot.volume : 0;
          const active = Boolean(slot && idx === selectedPlayerIdx && slot.state === 'live' && slot.sourceId && vol > 0);
          group.querySelectorAll('span').forEach(function (bar, bIdx) {
            allHeights.forEach(function (cls) { bar.classList.remove(cls); });
            if (active) {
              const pick = allHeights[Math.min(allHeights.length - 1, Math.floor((Math.random() * 0.7 + 0.3) * (vol / 100) * allHeights.length))];
              bar.classList.add(pick);
              bar.classList.remove('bg-light-outline/50', 'dark:bg-dark-outline/50');
              bar.classList.add('bg-light-primary', 'dark:bg-dark-primary');
            } else {
              bar.classList.add(baseHeights[bIdx % baseHeights.length]);
              bar.classList.add('bg-light-outline/50', 'dark:bg-dark-outline/50');
              bar.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
            }
          });
        });
      }

      function setSharedQuality(quality) {
        const q = quality || 'Captura 720/480';
        if (liveOutputQuality) liveOutputQuality.value = q;
        const inputQualityEl = document.getElementById('input-quality');
        if (inputQualityEl) inputQualityEl.value = q;
      }

      async function applyQualityChange(newQuality) {
        const slot = playerSlots[selectedPlayerIdx] || playerSlots[0];
        if (!slot) return;
        const prevQuality = slot.quality;
        const srcObj = connectedSources.find(function (s) { return s.id === slot.sourceId; });
        slot.quality = newQuality;
        if (srcObj) srcObj.quality = newQuality;
        setSharedQuality(newQuality);
        refreshSlotMedia(selectedPlayerIdx);
        syncControlsToSelectedSlot();
        if (!srcObj) return;
        try {
          const res = await fetch('/api/sources/' + encodeURIComponent(srcObj.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ quality: newQuality })
          });
          if (!res.ok) throw new Error('No se pudo guardar la calidad');
          renderSourcesTable();
        } catch {
          slot.quality = prevQuality;
          srcObj.quality = prevQuality;
          setSharedQuality(prevQuality);
          refreshSlotMedia(selectedPlayerIdx);
          syncControlsToSelectedSlot();
        }
      }

      function syncControlsToSelectedSlot() {
        const slot = playerSlots[selectedPlayerIdx] || playerSlots[0];
        if (liveSourceSelect) {
          liveSourceSelect.value = slot.sourceId || '';
        }
        const srcObj = connectedSources.find(function (s) { return s.id === slot.sourceId; });
        const inputQualityEl = document.getElementById('input-quality');
        const effectiveQuality = (srcObj && srcObj.quality) || slot.quality || (inputQualityEl && inputQualityEl.value) || 'Captura 720/480';
        slot.quality = effectiveQuality;
        setSharedQuality(effectiveQuality);
        if (liveStatusBadge) {
          liveStatusBadge.classList.remove(
            'bg-light-primary', 'dark:bg-dark-primary', 'text-light-on-primary', 'dark:text-dark-on-primary',
            'bg-light-surface-container', 'dark:bg-dark-surface-container', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant',
            'bg-light-error/15', 'dark:bg-dark-error/15', 'text-light-error', 'dark:text-dark-error'
          );
          if (slot.state === 'live' && slot.sourceId) {
            liveStatusBadge.textContent = 'En directo';
            liveStatusBadge.classList.add('bg-light-primary', 'dark:bg-dark-primary', 'text-light-on-primary', 'dark:text-dark-on-primary');
          } else if (slot.state === 'paused' && slot.sourceId) {
            liveStatusBadge.textContent = 'Pausado';
            liveStatusBadge.classList.add('bg-light-surface-container', 'dark:bg-dark-surface-container', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          } else if (slot.state === 'finished') {
            liveStatusBadge.textContent = 'Finalizado';
            liveStatusBadge.classList.add('bg-light-error/15', 'dark:bg-dark-error/15', 'text-light-error', 'dark:text-dark-error');
          } else {
            liveStatusBadge.textContent = 'En espera';
            liveStatusBadge.classList.add('bg-light-surface-container', 'dark:bg-dark-surface-container', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          }
        }
      }

      function buildLiveFeedHtml(srcObj, opts) {
        const playing = Boolean(opts && opts.playing);
        const audible = Boolean(opts && opts.audible);
        const url = ((srcObj && srcObj.url) || '').trim();
        const coverHtml = function () {
          return '<img src="' + (srcObj ? srcObj.img : '') + '" alt="' + escHtml(srcObj ? srcObj.name : '') + '" class="w-full h-full object-cover">';
        };
        if (srcObj && srcObj.mode === 'URL LINK' && url) {
          if (/\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(url)) {
            return '<video class="live-video w-full h-full object-cover" src="' + escHtml(url) + '"' +
              (playing ? ' autoplay' : '') +
              (audible ? '' : ' muted') +
              ' playsinline loop preload="metadata"></video>';
          }
          const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/);
          if (ytMatch) {
            if (!playing) return coverHtml();
            const originParam = window.location.origin && window.location.origin !== 'null'
              ? '&origin=' + encodeURIComponent(window.location.origin)
              : '';
            return '<iframe class="live-yt w-full h-full" src="https://www.youtube.com/embed/' + ytMatch[1] + '?autoplay=1&enablejsapi=1' + originParam + '&mute=1&playsinline=1&rel=0" title="' + escHtml(srcObj.name || 'En directo') + '" referrerpolicy="strict-origin-when-cross-origin" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
          }
          const twMatch = url.match(/twitch\.tv\/([a-z0-9_]{3,})(?:[/?#]|$)/i);
          if (twMatch && !/(videos|clips|directory|settings|login)/i.test(twMatch[1])) {
            if (!playing) return coverHtml();
            const parent = encodeURIComponent(window.location.hostname || 'localhost');
            return '<iframe class="w-full h-full" src="https://player.twitch.tv/?channel=' + twMatch[1].toLowerCase() + '&parent=' + parent + '&muted=' + (audible ? 'false' : 'true') + '&autoplay=true" title="' + escHtml(srcObj.name || 'En directo') + '" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
          }
        }
        return coverHtml();
      }

      function findActiveSessionForSource(sourceId) {
        if (!sourceId) return null;
        return activeSessionsList.find(function (x) { return x.source_id === sourceId; }) || null;
      }

      function syncLiveSlotsWithSessions(sessions) {
        const changedStates = [];
        playerSlots.forEach(function (slot, idx) {
          if (!slot.sourceId) return;
          const match = (sessions || []).find(function (x) { return x.source_id === slot.sourceId; }) || null;
          slot.sessionId = match ? match.id : null;
          if (!match && slot.state === 'live') {
            slot.state = 'paused';
            changedStates.push(idx);
          }
        });
        return changedStates;
      }

      function finishLiveSlotForSession(sessionId) {
        const changed = [];
        if (!sessionId) return changed;
        playerSlots.forEach(function (slot, idx) {
          if (slot.sessionId === sessionId) {
            slot.sessionId = null;
            if (slot.state === 'live' || slot.state === 'paused') {
              slot.state = 'finished';
              changed.push(idx);
            }
          }
        });
        return changed;
      }

      async function ensureCaptureForSlot(slot) {
        if (!slot || !slot.sourceId) return false;
        const existing = slot.sessionId
          ? activeSessionsList.find(function (x) { return x.id === slot.sessionId; }) || null
          : findActiveSessionForSource(slot.sourceId);
        if (existing) {
          slot.sessionId = existing.id;
          return true;
        }
        try {
          const res = await fetch('/api/capture-sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ sourceId: slot.sourceId }),
          });
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok || !data.session) return false;
          slot.sessionId = data.session.id;
          if (!activeSessionsList.some(function (x) { return x.id === data.session.id; })) {
            activeSessionsList.push(data.session);
          }
          return true;
        } catch (e) {
          return false;
        }
      }

      function liveSlotAudible(idx) {
        const slot = playerSlots[idx];
        return Boolean(slot && idx === selectedPlayerIdx && slot.state === 'live' && !slot.muted && slot.volume > 0);
      }

      function postToYouTubeIframe(iframe, func, args) {
        try {
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*');
          }
        } catch (e) {}
      }

      function applyLiveAudioOutputs() {
        if (!livePlayersGrid) return;
        livePlayersGrid.querySelectorAll('.live-player-card').forEach(function (card) {
          const idx = Number(card.dataset.slot || 0);
          const slot = playerSlots[idx];
          const audible = liveSlotAudible(idx);
          const vid = card.querySelector('.live-video');
          if (vid) vid.muted = !audible;
          const yt = card.querySelector('iframe.live-yt');
          if (yt) {
            postToYouTubeIframe(yt, audible ? 'unMute' : 'mute', []);
            postToYouTubeIframe(yt, 'setVolume', [slot ? Math.round(slot.volume) : 80]);
          }
        });
        updateLiveAudioBars();
      }

      function updateSelectedCardStyles() {
        if (!livePlayersGrid) return;
        livePlayersGrid.querySelectorAll('.live-player-card').forEach(function (card) {
          const idx = Number(card.dataset.slot || 0);
          const sel = idx === selectedPlayerIdx;
          card.classList.toggle('border-light-primary', sel);
          card.classList.toggle('dark:border-dark-primary', sel);
          card.classList.toggle('ring-2', sel);
          card.classList.toggle('ring-light-primary/40', sel);
          card.classList.toggle('dark:ring-dark-primary/40', sel);
          card.classList.toggle('border-light-outline-variant/60', !sel);
          card.classList.toggle('dark:border-dark-outline-variant/60', !sel);
        });
      }

      function enhanceLiveMedia(rootEl) {
        if (!rootEl) return;
        rootEl.querySelectorAll('.live-video').forEach(function (video) {
          const card = video.closest('.live-player-card');
          const idx = card ? Number(card.dataset.slot || 0) : 0;
          const slot = playerSlots[idx];
          if (!slot) return;
          video.muted = !liveSlotAudible(idx);
          try { video.volume = Math.max(0, Math.min(1, slot.volume / 100)); } catch (e) {}
          if (slot.state === 'paused') {
            video.pause();
          } else if (slot.state === 'live') {
            const played = video.play();
            if (played && played.catch) played.catch(function () {});
          }
        });
        rootEl.querySelectorAll('iframe.live-yt').forEach(function (f) {
          f.addEventListener('load', function () { applyLiveAudioOutputs(); });
        });
      }

      function refreshSlotMedia(idx) {
        if (!livePlayersGrid) return;
        const slot = playerSlots[idx];
        const card = livePlayersGrid.querySelector('.live-player-card[data-slot="' + idx + '"]');
        const media = card ? card.querySelector('.live-media') : null;
        if (!slot || !card || !media) {
          renderLivePlayer();
          return;
        }
        const srcObj = connectedSources.find(function (s) { return s.id === slot.sourceId; }) || null;
        const hasFeed = Boolean(srcObj && (slot.state === 'live' || slot.state === 'paused'));
        const emptyMsg = slot.state === 'finished' ? 'Captura finalizada' : 'Sin captura en curso';
        media.innerHTML = hasFeed
          ? buildLiveFeedHtml(srcObj, { playing: slot.state === 'live', audible: liveSlotAudible(idx) }) +
            (slot.state === 'paused'
              ? '<div class="absolute inset-0 bg-dark-surface-container-lowest/60 backdrop-blur-sm flex items-center justify-center"><span data-design-text-token="headline-md" class="font-headline text-headline-md px-gutter-md py-gutter-xs rounded bg-dark-surface-container/90 text-dark-on-surface border border-dark-outline-variant/60">Captura en pausa</span></div>'
              : '')
          : '<div class="flex flex-col items-center justify-center gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"><span class="material-symbols-outlined text-display-lg" aria-hidden="true">videocam_off</span><p data-design-text-token="body-md" class="font-body text-body-md">' + emptyMsg + '</p></div>';
        const dot = card.querySelector('.live-dot');
        if (dot) {
          const dotClass = hasFeed
            ? (slot.state === 'live' ? 'bg-light-primary dark:bg-dark-primary' : 'bg-light-outline dark:bg-dark-outline')
            : (slot.state === 'finished' ? 'bg-light-error dark:bg-dark-error' : 'bg-light-outline dark:bg-dark-outline');
          dot.className = 'live-dot w-2.5 h-2.5 rounded-full shrink-0 ' + dotClass;
        }
        const titleEl = card.querySelector('.live-title');
        if (titleEl) {
          const vc = liveViewCountSelect ? Math.max(1, parseInt(liveViewCountSelect.value, 10) || 1) : 1;
          titleEl.textContent = srcObj ? srcObj.name : (vc > 1 ? 'Pantalla ' + (idx + 1) + ' · Sin fuente' : 'Sin fuente seleccionada');
        }
        const metaEl = card.querySelector('.live-meta');
        if (metaEl) {
          metaEl.textContent = srcObj ? (srcObj.mode + ' · ' + slot.quality) : ('Salida: ' + slot.quality);
        }
        enhanceLiveMedia(media);
        applyLiveAudioOutputs();
      }

      function renderLivePlayer() {
        const viewCount = liveViewCountSelect ? Math.max(1, parseInt(liveViewCountSelect.value, 10) || 1) : 1;
        if (selectedPlayerIdx >= viewCount) selectedPlayerIdx = 0;
        updateLiveGridLayout(viewCount);
        syncControlsToSelectedSlot();

        if (livePlayersGrid) {
          let html = '';
          for (let i = 0; i < viewCount; i += 1) {
            const slot = playerSlots[i];
            const srcObj = connectedSources.find(function (s) { return s.id === slot.sourceId; }) || null;
            const hasFeed = Boolean(srcObj && (slot.state === 'live' || slot.state === 'paused'));
            const isSelected = i === selectedPlayerIdx;
            const borderClass = isSelected
              ? 'border-light-primary dark:border-dark-primary ring-2 ring-light-primary/40 dark:ring-dark-primary/40'
              : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-light-primary/50 dark:hover:border-dark-primary/50';
            const dotClass = hasFeed
              ? (slot.state === 'live' ? 'bg-light-primary dark:bg-dark-primary' : 'bg-light-outline dark:bg-dark-outline')
              : (slot.state === 'finished' ? 'bg-light-error dark:bg-dark-error' : 'bg-light-outline dark:bg-dark-outline');
            const titleText = srcObj ? srcObj.name : (viewCount > 1 ? 'Pantalla ' + (i + 1) + ' · Sin fuente' : 'Sin fuente seleccionada');
            const metaText = srcObj ? (srcObj.mode + ' · ' + slot.quality) : ('Salida: ' + slot.quality);
            const emptyMsg = slot.state === 'finished' ? 'Captura finalizada' : 'Sin captura en curso';

            html += '<section data-slot="' + i + '" class="live-player-card cursor-pointer rounded-lg border ' + borderClass + ' bg-light-surface-container-low/75 dark:bg-dark-surface-container-low/75 backdrop-blur-md overflow-hidden flex flex-col transition-all duration-state-change">' +
              '<div class="px-gutter-md py-gutter-sm bg-light-surface-container/75 dark:bg-dark-surface-container/75 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-gutter-sm">' +
                '<div class="flex items-center gap-gutter-sm min-w-0">' +
                  '<span class="live-dot w-2.5 h-2.5 rounded-full shrink-0 ' + dotClass + '"></span>' +
                  '<span data-design-text-token="title-sm" class="live-title font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">' + titleText + '</span>' +
                '</div>' +
                '<span data-design-text-token="mono-sm" class="live-meta font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">' + metaText + '</span>' +
              '</div>' +
              '<div class="live-media relative h-96 bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/90 flex items-center justify-center overflow-hidden" data-slot="' + i + '">' +
                (hasFeed
                  ? buildLiveFeedHtml(srcObj, { playing: slot.state === 'live', audible: liveSlotAudible(i) }) +
                    (slot.state === 'paused'
                      ? '<div class="absolute inset-0 bg-dark-surface-container-lowest/60 backdrop-blur-sm flex items-center justify-center"><span data-design-text-token="headline-md" class="font-headline text-headline-md px-gutter-md py-gutter-xs rounded bg-dark-surface-container/90 text-dark-on-surface border border-dark-outline-variant/60">Captura en pausa</span></div>'
                      : '')
                  : '<div class="flex flex-col items-center justify-center gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"><span class="material-symbols-outlined text-display-lg" aria-hidden="true">videocam_off</span><p data-design-text-token="body-md" class="font-body text-body-md">' + emptyMsg + '</p></div>') +
              '</div>' +
              '<div class="px-gutter-md py-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60 flex flex-wrap items-center justify-between gap-gutter-sm">' +
                '<div class="flex items-center gap-gutter-sm">' +
                  '<button type="button" data-slot="' + i + '" aria-label="Silenciar audio" class="live-mute-btn inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80 text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">' +
                    '<span class="material-symbols-outlined text-title-sm" aria-hidden="true">' + (slot.muted ? 'volume_off' : 'volume_up') + '</span>' +
                  '</button>' +
                  '<span data-design-text-token="label-sm" class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Audio</span>' +
                  '<div data-slot="' + i + '" class="live-audio-bars flex items-end gap-1 h-5 px-gutter-xs" aria-hidden="true">' +
                    '<span class="w-1 h-1.5 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                    '<span class="w-1 h-2 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                    '<span class="w-1 h-3 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                    '<span class="w-1 h-2.5 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                    '<span class="w-1 h-4 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                    '<span class="w-1 h-3 rounded-full bg-light-outline/50 dark:bg-dark-outline/50 transition-all duration-150"></span>' +
                  '</div>' +
                '</div>' +
                '<div class="flex items-center gap-gutter-sm">' +
                  '<input type="range" data-slot="' + i + '" min="0" max="100" value="' + slot.volume + '" aria-label="Volumen de audio" class="live-volume-slider w-24 accent-light-primary dark:accent-dark-primary">' +
                  '<span class="live-volume-value font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant w-10 text-right tabular-nums">' + slot.volume + '%</span>' +
                '</div>' +
              '</div>' +
            '</section>';
          }
          livePlayersGrid.innerHTML = html;

          livePlayersGrid.querySelectorAll('.live-player-card').forEach(function (card) {
            card.addEventListener('click', function () {
              const idx = Number(card.dataset.slot || 0);
              if (idx !== selectedPlayerIdx) {
                selectedPlayerIdx = idx;
                updateSelectedCardStyles();
                syncControlsToSelectedSlot();
                applyLiveAudioOutputs();
              }
            });
          });

          livePlayersGrid.querySelectorAll('.live-mute-btn').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
              e.stopPropagation();
              const idx = Number(btn.dataset.slot || 0);
              const slot = playerSlots[idx];
              if (!slot) return;
              slot.muted = !slot.muted;
              selectedPlayerIdx = idx;
              const ic = btn.querySelector('span');
              if (ic) ic.textContent = slot.muted ? 'volume_off' : 'volume_up';
              updateSelectedCardStyles();
              syncControlsToSelectedSlot();
              applyLiveAudioOutputs();
            });
          });

          livePlayersGrid.querySelectorAll('.live-volume-slider').forEach(function (slider) {
            slider.addEventListener('click', function (e) { e.stopPropagation(); });
            slider.addEventListener('input', function () {
              const idx = Number(slider.dataset.slot || 0);
              const slot = playerSlots[idx];
              if (!slot) return;
              slot.volume = Number(slider.value);
              slot.muted = slot.volume === 0;
              selectedPlayerIdx = idx;
              updateSelectedCardStyles();
              const card = slider.closest('.live-player-card');
              if (card) {
                const lbl = card.querySelector('.live-volume-value');
                const ic = card.querySelector('.live-mute-btn span');
                if (lbl) lbl.textContent = slot.volume + '%';
                if (ic) ic.textContent = slot.muted ? 'volume_off' : 'volume_up';
                const vid = card.querySelector('.live-video');
                if (vid) {
                  vid.muted = !liveSlotAudible(idx);
                  try { vid.volume = Math.max(0, Math.min(1, slot.volume / 100)); } catch (e) {}
                }
              }
              applyLiveAudioOutputs();
            });
          });

          enhanceLiveMedia(livePlayersGrid);
        }

        if (liveAudioTimer) {
          clearInterval(liveAudioTimer);
          liveAudioTimer = null;
        }
        const anyLive = playerSlots.slice(0, viewCount).some(function (s) { return s.state === 'live' && s.sourceId; });
        if (anyLive) {
          liveAudioTimer = setInterval(updateLiveAudioBars, 220);
        }
        updateLiveAudioBars();
      }

      function syncLiveSources(assignSourceId) {
        if (!liveSourceSelect) return;
        const activeSources = connectedSources.filter(function (s) { return s.status !== 'disconnected'; });
        liveSourceSelect.innerHTML = '';
        if (activeSources.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin fuentes conectadas';
          liveSourceSelect.appendChild(opt);
          playerSlots.forEach(function (s) {
            if (s.sourceId) s.lastSourceId = s.sourceId;
            s.sourceId = '';
            s.state = 'idle';
            s.sessionId = null;
          });
        } else {
          activeSources.forEach(function (src) {
            const opt = document.createElement('option');
            opt.value = src.id;
            opt.textContent = src.name + ' (' + src.mode + ')';
            liveSourceSelect.appendChild(opt);
          });
          if (assignSourceId && activeSources.some(function (s) { return s.id === assignSourceId; })) {
            const targetIdx = playerSlots.findIndex(function (s) { return !s.sourceId; });
            const slotIdx = targetIdx >= 0 ? targetIdx : selectedPlayerIdx;
            playerSlots[slotIdx].sourceId = assignSourceId;
            playerSlots[slotIdx].state = 'paused';
            playerSlots[slotIdx].sessionId = null;
            selectedPlayerIdx = slotIdx;
          } else {
            playerSlots.forEach(function (s) {
              if (s.sourceId && !activeSources.some(function (c) { return c.id === s.sourceId; })) {
                s.lastSourceId = s.sourceId;
                s.sourceId = '';
                s.state = 'idle';
                s.sessionId = null;
              }
            });
            if (!playerSlots.some(function (s) { return s.sourceId; })) {
              playerSlots[0].sourceId = activeSources[0].id;
              playerSlots[0].state = 'paused';
              selectedPlayerIdx = 0;
            }
          }
        }
        playerSlots.forEach(function (s) {
          if (!s.sourceId) return;
          const src = activeSources.find(function (c) { return c.id === s.sourceId; });
          if (src && src.quality) s.quality = src.quality;
        });
        renderLivePlayer();
        syncControlsToSelectedSlot();
      }

      if (liveViewCountSelect) {
        liveViewCountSelect.addEventListener('change', renderLivePlayer);
      }

      if (liveSourceSelect) {
        liveSourceSelect.addEventListener('change', function () {
          const slot = playerSlots[selectedPlayerIdx];
          if (!slot) return;
          slot.sourceId = liveSourceSelect.value;
          slot.sessionId = null;
          slot.state = slot.sourceId ? 'paused' : 'idle';
          refreshSlotMedia(selectedPlayerIdx);
          syncControlsToSelectedSlot();
          applyLiveAudioOutputs();
        });
      }

      if (liveOutputQuality) {
        liveOutputQuality.addEventListener('change', function () {
          applyQualityChange(liveOutputQuality.value);
        });
      }
      const inicioQualityEl = document.getElementById('input-quality');
      if (inicioQualityEl) {
        inicioQualityEl.addEventListener('change', function () {
          applyQualityChange(inicioQualityEl.value);
        });
      }

      if (btnLiveResume) {
        btnLiveResume.addEventListener('click', async function () {
          const slot = playerSlots[selectedPlayerIdx];
          const sourceId = slot && (slot.sourceId || slot.lastSourceId);
          if (!slot || !sourceId) return;
          btnLiveResume.disabled = true;
          try {
            await setRemoteSourceStatus(sourceId, 'connected').catch(function () { return false; });
            slot.sourceId = sourceId;
            slot.lastSourceId = '';
            syncLiveSources();
            const ok = await ensureCaptureForSlot(slot);
            if (!ok) return;
            slot.state = 'live';
            refreshSlotMedia(selectedPlayerIdx);
            syncControlsToSelectedSlot();
            startSessionPolling();
          } finally {
            btnLiveResume.disabled = false;
          }
        });
      }

      if (btnLivePause) {
        btnLivePause.addEventListener('click', async function () {
          const slot = playerSlots[selectedPlayerIdx];
          if (!slot || !slot.sourceId || slot.state === 'finished' || slot.state === 'idle') return;
          btnLivePause.disabled = true;
          try {
            // Pausar solo detiene la vista previa: el estado de la fuente en la BD
            // no admite 'paused' y la fuente debe quedar conectada para reanudar.
            slot.state = 'paused';
            refreshSlotMedia(selectedPlayerIdx);
            syncControlsToSelectedSlot();
          } finally {
            btnLivePause.disabled = false;
          }
        });
      }

      if (btnLiveFinish) {
        btnLiveFinish.addEventListener('click', async function () {
          const slot = playerSlots[selectedPlayerIdx];
          if (!slot || !slot.sourceId) return;
          const sourceId = slot.sourceId;
          slot.lastSourceId = sourceId;
          btnLiveFinish.disabled = true;
          try {
            let sessionId = slot.sessionId || null;
            if (!sessionId) {
              const listRes = await fetch('/api/capture-sessions?active=1&limit=50');
              const listData = await listRes.json().catch(function () { return {}; });
              const found = (listData.sessions || []).find(function (x) { return x.source_id === sourceId; });
              if (found) sessionId = found.id;
            }
            if (sessionId) {
              await fetch('/api/capture-sessions/' + sessionId + '/process', { method: 'POST', headers: { 'X-CSRF-TOKEN': getCsrfToken() } }).catch(function () {});
              await fetch('/api/capture-sessions/' + sessionId, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ status: 'delivered' })
              }).catch(function () {});
              finishLiveSlotForSession(sessionId);
              activeSessionsList = activeSessionsList.filter(function (x) { return x.id !== sessionId; });
              if (!activeSessionsList.length) stopSessionPolling();
            }
            await setRemoteSourceStatus(sourceId, 'disconnected').catch(function () { return false; });
          } catch (e) {} finally {
            btnLiveFinish.disabled = false;
          }
          slot.state = 'finished';
          slot.sessionId = null;
          refreshSlotMedia(selectedPlayerIdx);
          syncControlsToSelectedSlot();
          loadSources();
          loadAllClips();
          loadDeliveredClipsPreview();
        });
      }

      syncPlanViewOptions();
      renderLivePlayer();
      fetch('/api/me')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
           const entPlan = data && data.entitlement && data.entitlement.plan === 'kiu_pro' ? 'kiu_pro' : data && data.entitlement && data.entitlement.plan === 'kiu' ? 'kiu' : null;
           const plan = entPlan || (data && data.membership && data.membership.plan === 'kiu_pro' ? 'kiu_pro' : data && data.membership && data.membership.plan === 'kiu' ? 'kiu' : null);
          if (plan && plan !== activePlan) {
            activePlan = plan;
            syncPlanViewOptions();
            syncClipsFolderSelect();
          }
          if (typeof applyPubPlanLimits === 'function') applyPubPlanLimits();
          if (typeof applyCalPlanGating === 'function') applyCalPlanGating();
          if (typeof loadPubSettings === 'function') loadPubSettings();
        })
        .catch(function () {});
      loadSources();
      loadActiveSession();
      loadDeliveredClipsPreview();
      loadAllClips();

      function escHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
      }

      function showSourceFormError(msg) {
        const el = document.getElementById('source-form-error');
        if (!el) return;
        el.textContent = msg || '';
        el.hidden = !msg;
      }

      function sourceStatusLabel(status) {
        if (status === 'connected') return 'Conectado';
        if (status === 'connecting') return 'Conectando';
        if (status === 'paused') return 'Pausado';
        if (status === 'disconnected') return 'Desconectado';
        if (status === 'error') return 'Error';
        return 'Conectado';
      }

      function renderSourcesTable() {
        if (!tableBody) return;
        tableBody.innerHTML = '';
        if (connectedSources.length === 0) {
          const tr0 = document.createElement('tr');
          tr0.innerHTML = '<td colspan="5" class="px-gutter-md py-gutter-xl text-center"><span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin fuentes</span></td>';
          tableBody.appendChild(tr0);
          return;
        }
        connectedSources.forEach(function (src) {
          const tr = document.createElement('tr');
          tr.className = 'border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60';
          const connLabel = sourceStatusLabel(src.status);
          const statusClass = connLabel === 'Conectado'
            ? 'text-light-success dark:text-dark-success'
            : connLabel === 'Pausado'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
          tr.innerHTML =
            '<td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">' + escHtml(src.name) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(src.mode) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm ' + statusClass + '">' + escHtml(connLabel) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(src.quality) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm text-right"><button type="button" class="remove-source font-label text-label-sm text-light-error dark:text-dark-error hover:underline" data-source-id="' + escHtml(src.id) + '">Desconectar</button></td>';
          tableBody.appendChild(tr);
        });
      }

      function setLocalSourceStatus(sourceId, status) {
        const src = connectedSources.find(function (s) { return s.id === sourceId; });
        if (src) src.status = status;
        renderSourcesTable();
        syncLiveSources();
      }

      async function setRemoteSourceStatus(sourceId, status) {
        if (!sourceId) return false;
        const res = await fetch('/api/sources/' + encodeURIComponent(sourceId), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify({ status: status })
        });
        if (!res.ok) return false;
        setLocalSourceStatus(sourceId, status);
        return true;
      }

      async function loadSources() {
        try {
          const res = await fetch('/api/sources');
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok) throw new Error(data.error || 'No se pudieron cargar las fuentes');
          connectedSources = (data.sources || []).map(function (s, idx) {
            return { id: s.id, name: s.name, mode: s.mode, url: s.url, quality: s.quality, status: s.status, img: liveFeeds[idx % liveFeeds.length] };
          });
          fuentesCount = connectedSources.filter(function (s) { return s.status !== 'disconnected'; }).length;
          renderSourcesTable();
          syncLiveSources();
          connectedSources.forEach(function (s) { ensureClipFolder(s.id, s.name); });
          if (prodStatusText && !activeSessionId) {
            prodStatusText.textContent = fuentesCount ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
          }
        } catch (e) {
          if (tableBody) {
            tableBody.innerHTML = '<tr><td colspan="5" class="px-gutter-md py-gutter-xl text-center"><span class="font-body text-body-md text-light-error dark:text-dark-error">' + escHtml(e && e.message ? e.message : 'No se pudieron cargar las fuentes') + '</td></tr>';
          }
        }
      }

      async function connectAndGoToBrand() {
        const nombreEl = document.getElementById('input-source-name');
        const nombre = nombreEl ? nombreEl.value.trim() : '';
        const enlace = sourceUrlInput ? sourceUrlInput.value.trim() : '';
        const calidadEl = document.getElementById('input-quality');
        const calidad = calidadEl ? calidadEl.value : 'Captura 720/480';
        const clipCountEl = document.getElementById('input-clip-count');
        const minDurEl = document.getElementById('input-min-duration');
        const maxDurEl = document.getElementById('input-max-duration');
        const clipCount = clipCountEl ? Number(clipCountEl.value) : 2;
        const minDuration = minDurEl ? Number(minDurEl.value) : 5;
        const maxDuration = maxDurEl ? Number(maxDurEl.value) : 60;
        const brandSourceInput = document.getElementById('brand-source-input');

        showSourceFormError('');
        if (!enlace) { showSourceFormError('Pega el enlace de la fuente'); return; }
        try {
          const u = new URL(enlace);
          if (!['http:', 'https:'].includes(u.protocol)) throw new Error('protocolo');
        } catch (e) { showSourceFormError('El enlace no es válido'); return; }
        if (!(minDuration >= 1) || !(maxDuration >= 5) || minDuration >= maxDuration) {
          showSourceFormError('Revisa las duraciones: mínima menor que máxima');
          return;
        }

        if (btnConectarFuente) btnConectarFuente.disabled = true;
        try {
          const res = await fetch('/api/sources', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ name: nombre, mode: selectedMode, url: enlace, quality: calidad, clipCount: clipCount, minDuration: minDuration, maxDuration: maxDuration }),
          });
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok || !data.source) {
            showSourceFormError(data.error || 'No se pudo conectar la fuente');
            return;
          }
          const src = data.source;
          const newSource = { id: src.id, name: src.name, mode: src.mode, url: src.url, quality: src.quality, status: src.status, img: liveFeeds[connectedSources.length % liveFeeds.length] };
          const existingIndex = connectedSources.findIndex(function (s) { return s.id === src.id; });
          if (existingIndex >= 0) connectedSources[existingIndex] = newSource;
          else connectedSources.push(newSource);
          fuentesCount = connectedSources.filter(function (s) { return s.status !== 'disconnected'; }).length;
          renderSourcesTable();
          syncLiveSources(src.id);
          ensureClipFolder(src.id, src.name);
          if (brandSourceInput) brandSourceInput.value = src.name;
          if (nombreEl) nombreEl.value = '';
          if (sourceUrlInput) sourceUrlInput.value = '';
          if (prodStatusText && !activeSessionId) prodStatusText.textContent = fuentesCount ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
          switchView('mi-marca');
          window.scrollTo(0, 0);
        } catch (e) {
          showSourceFormError('No se pudo conectar con el servidor');
        } finally {
          if (btnConectarFuente) btnConectarFuente.disabled = false;
        }
      }

      if (tableBody) {
        tableBody.addEventListener('click', async function (e) {
          const btn = e.target && e.target.closest ? e.target.closest('.remove-source') : null;
          if (!btn) return;
          const sid = btn.dataset.sourceId;
          btn.disabled = true;
          try {
            const res = await fetch('/api/sources/' + sid, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            if (!res.ok) {
              const data = await res.json().catch(function () { return {}; });
              throw new Error(data.error || 'No se pudo desconectar');
            }
            connectedSources.forEach(function (s) { if (s.id === sid) s.status = 'disconnected'; });
            fuentesCount = connectedSources.filter(function (s) { return s.status !== 'disconnected'; }).length;
            // La carpeta y sus clips se quedan: desconectar solo apaga el enlace.
            renderSourcesTable();
            syncLiveSources();
            syncClipsFolderSelect();
            renderClipsView();
            if (prodStatusText && !activeSessionId) prodStatusText.textContent = fuentesCount ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
          } catch (err) {
            btn.disabled = false;
            if (prodStatusText) prodStatusText.textContent = err && err.message ? err.message : 'No se pudo desconectar la fuente';
          }
        });
      }

      if (btnConectarFuente) {
        btnConectarFuente.addEventListener('click', connectAndGoToBrand);
      }
      if (formCaptura) {
        formCaptura.addEventListener('submit', function (e) {
          e.preventDefault();
          connectAndGoToBrand();
        });
      }

      // Estado de las producciones: Captura -> Edición -> Entrega -> Vista previa en Revisar clips
      let capturing = false;
      let activeSessionTarget = 0;
      let pipelineTimers = [];
      const line01 = document.getElementById('line-0-1');
      const line12 = document.getElementById('line-1-2');
      const line34 = document.getElementById('line-3-4');
      const step1 = document.getElementById('step-1');
      const step2 = document.getElementById('step-2');
      const spin1 = document.getElementById('spin-1');
      const spin2 = document.getElementById('spin-2');
      const spin3 = document.getElementById('spin-3');
      const revisarClipsGrid = document.getElementById('revisar-clips-grid');
      const clipCountInput = document.getElementById('input-clip-count');
      let clipsDelivered = false;

      function getConfiguredClipCount() {
        const raw = clipCountInput ? parseInt(clipCountInput.value, 10) : 2;
        return Math.max(1, Math.min(50, isNaN(raw) ? 2 : raw));
      }

      function updateRevisarGridCols(count) {
        if (!revisarClipsGrid) return;
        revisarClipsGrid.classList.remove('grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'max-h-96', 'overflow-y-auto', 'pr-gutter-xs');
        if (count <= 2) {
          revisarClipsGrid.classList.add('grid-cols-2');
        } else {
          revisarClipsGrid.classList.add('grid-cols-3');
        }
        if (count > 6) {
          revisarClipsGrid.classList.add('max-h-96', 'overflow-y-auto', 'pr-gutter-xs');
        }
      }

      function setLineActive(el, active) {
        if (!el) return;
        el.style.width = '';
        if (active) {
          el.classList.remove('w-0');
          el.classList.add('w-full');
        } else {
          el.classList.add('w-0');
          el.classList.remove('w-full');
        }
      }

      function setStepActive(el, active) {
        if (!el) return;
        if (active) {
          el.classList.remove('border-light-outline-variant', 'dark:border-dark-outline-variant', 'bg-light-surface-container', 'dark:bg-dark-surface-container', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          el.classList.add('border-light-primary', 'dark:border-dark-primary', 'bg-light-surface-container-lowest', 'dark:bg-dark-surface-container-high', 'text-light-primary', 'dark:text-dark-primary');
        } else {
          el.classList.add('border-light-outline-variant', 'dark:border-dark-outline-variant', 'bg-light-surface-container', 'dark:bg-dark-surface-container', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          el.classList.remove('border-light-primary', 'dark:border-dark-primary', 'bg-light-surface-container-lowest', 'dark:bg-dark-surface-container-high', 'text-light-primary', 'dark:text-dark-primary');
        }
      }

      let pipelineAnimTimer = null;
      let pipelineAnimStage = '';
      let pipelineStageStartedAt = 0;

      function setLineProgress(el, pct) {
        if (!el) return;
        el.classList.remove('w-0', 'w-full');
        el.style.width = Math.max(0, Math.min(100, pct)) + '%';
      }

      function setStepFill(el, pct) {
        if (!el) return;
        if (pct <= 0) {
          el.style.background = '';
          return;
        }
        el.style.background = 'conic-gradient(from -90deg, color-mix(in srgb, currentColor 55%, transparent) ' + pct + '%, transparent ' + pct + '%)';
      }

      function stopPipelineAnimation() {
        if (pipelineAnimTimer) {
          clearInterval(pipelineAnimTimer);
          pipelineAnimTimer = null;
        }
        pipelineAnimStage = '';
        [step1, step2, step3].forEach(function (el) { if (el) el.style.background = ''; });
      }

      function tickPipelineAnimation() {
        const elapsed = Date.now() - pipelineStageStartedAt;
        const fillPct = Math.min(100, (elapsed / 12000) * 100);
        const linePct = Math.min(92, 100 * (1 - Math.exp(-elapsed / 5000)));
        if (pipelineAnimStage === 'capturing') {
          setStepFill(step1, fillPct);
          setLineProgress(line01, linePct);
        } else if (pipelineAnimStage === 'editing') {
          setStepFill(step2, fillPct);
          setLineProgress(line12, linePct);
        }
      }

      function startPipelineAnimation(stage) {
        if (pipelineAnimStage === stage && pipelineAnimTimer) return;
        stopPipelineAnimation();
        pipelineAnimStage = stage;
        pipelineStageStartedAt = Date.now();
        tickPipelineAnimation();
        pipelineAnimTimer = setInterval(tickPipelineAnimation, 50);
      }

      const revisarClipsEmpty = document.getElementById('revisar-clips-empty');

      function resetRevisarClips() {
        if (!revisarClipsGrid) return;
        clipsDelivered = false;
        revisarClipsGrid.innerHTML = '';
        revisarClipsGrid.hidden = true;
        if (revisarClipsEmpty) {
          revisarClipsEmpty.hidden = false;
          revisarClipsEmpty.textContent = activeSessionId
            ? 'La producción sigue activa. Los clips aparecerán aquí conforme se generen.'
            : 'Los clips aparecerán aquí cuando la producción complete su entrega.';
        }
      }

      const clipsFolderSelect = document.getElementById('clips-folder-select');
      const clipsGrid = document.getElementById('clips-grid');
      const clipsCountBadge = document.getElementById('clips-count-badge');
      const clipsSelectAll = document.getElementById('clips-select-all');
      const clipsSelectedCount = document.getElementById('clips-selected-count');
      const clipsPublishSelected = document.getElementById('clips-publish-selected');
      const selectedClipIds = new Set();

      function syncClipSelectionUi() {
        const visibleFolder = clipFolders.find(function (f) { return f.id === (clipsFolderSelect ? clipsFolderSelect.value : ''); }) || null;
        const visibleClips = visibleFolder ? visibleFolder.clips : [];
        const selectedVisible = visibleClips.filter(function (clip) { return selectedClipIds.has(String(clip.id)); }).length;
        if (clipsSelectedCount) clipsSelectedCount.textContent = selectedClipIds.size + (selectedClipIds.size === 1 ? ' seleccionado' : ' seleccionados');
        if (clipsPublishSelected) clipsPublishSelected.disabled = selectedClipIds.size === 0;
        if (clipsSelectAll) {
          clipsSelectAll.checked = visibleClips.length > 0 && selectedVisible === visibleClips.length;
          clipsSelectAll.indeterminate = selectedVisible > 0 && selectedVisible < visibleClips.length;
          clipsSelectAll.disabled = visibleClips.length === 0;
        }
      }

      function syncClipsFolderSelect(selectId) {
        if (!clipsFolderSelect) return;
        const maxFolders = activePlan === 'kiu_pro' ? 6 : 3;
        const visibleFolders = clipFolders.slice(0, maxFolders);
        const prev = selectId || clipsFolderSelect.value;
        clipsFolderSelect.innerHTML = '';
        if (visibleFolders.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin carpetas disponibles';
          clipsFolderSelect.appendChild(opt);
        } else {
          visibleFolders.forEach(function (f) {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.name + ' (' + f.clips.length + ')';
            clipsFolderSelect.appendChild(opt);
          });
          const exists = visibleFolders.some(function (f) { return f.id === prev; });
          clipsFolderSelect.value = exists ? prev : visibleFolders[0].id;
        }
        if (typeof syncPubSelectors === 'function') syncPubSelectors();
        if (typeof syncCalSelectors === 'function') syncCalSelectors();}

      function ensureClipFolder(folderId, folderName) {
        let folder = clipFolders.find(function (f) { return f.id === folderId; });
        let created = false;
        if (!folder) {
          folder = { id: folderId, name: folderName, clips: [], calActive: false, calSchedule: [] };
          clipFolders.push(folder);
          created = true;
        } else if (folderName) {
          folder.name = folderName;
        }
        if (created) syncClipsFolderSelect(folderId);
        renderClipsView();
        return folder;
      }

      function renderClipsView() {
        if (!clipsGrid) return;
        const selectedId = clipsFolderSelect ? clipsFolderSelect.value : '';
        const folder = clipFolders.find(function (f) { return f.id === selectedId; }) || null;
        const clips = folder ? folder.clips : [];

        if (clipsCountBadge) {
          const totalClips = clipFolders.reduce(function (sum, f) { return sum + f.clips.length; }, 0);
          clipsCountBadge.textContent = totalClips + (totalClips === 1 ? ' clip' : ' clips');
        }

        if (clips.length === 0) {
          clipsGrid.innerHTML = '<div class="col-span-full rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/75 dark:bg-dark-surface-container-low/75 backdrop-blur-md p-gutter-xl flex flex-col items-center justify-center gap-gutter-sm">' +
            '<span class="material-symbols-outlined text-display-lg text-light-primary dark:text-dark-primary" aria-hidden="true">video_library</span>' +
            '<p data-design-text-token="body-md" class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin clips generados en esta carpeta</p>' +
          '</div>';
          syncClipSelectionUi();
          return;
        }

        clipsGrid.innerHTML = clips.map(function (clip, idx) {
          return '<article class="rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/75 dark:bg-dark-surface-container-low/75 backdrop-blur-md overflow-hidden flex flex-col">' +
            '<button type="button" data-clip-idx="' + idx + '" aria-label="Reproducir ' + escHtml(clip.title) + '" class="clip-play-btn group relative aspect-[9/16] w-full bg-light-surface-container/75 dark:bg-dark-surface-container-lowest/90 overflow-hidden">' +
              '<video class="clip-video w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter" src="' + escHtml(clip.fileUrl || '') + '" poster="' + escHtml(clip.img || '') + '" preload="metadata" muted playsinline loop></video>' +
              '<span class="absolute inset-0 bg-dark-surface-container-lowest/35 flex items-center justify-center">' +
                '<span class="clip-play-icon material-symbols-outlined text-display-lg text-light-on-primary" aria-hidden="true">' + (clip.playing ? 'pause_circle' : 'play_circle') + '</span>' +
              '</span>' +
              '<span class="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container/85 text-dark-on-surface font-mono text-mono-sm">' + clip.duration + '</span>' +
            '</button>' +
            '<div class="p-gutter-sm flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">' +
              '<div class="min-w-0">' +
                '<p data-design-text-token="title-sm" class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">' + escHtml(clip.title) + '</p>' +
                '<p data-design-text-token="label-sm" class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">' + escHtml(folder.name) + '</p>' +
              '</div>' +
              '<div class="flex items-center gap-gutter-xs shrink-0">' +
                '<label class="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 cursor-pointer" title="Seleccionar clip">' +
                  '<input type="checkbox" class="clip-select-checkbox rounded border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary focus:ring-light-primary dark:focus:ring-dark-primary" data-clip-id="' + escHtml(String(clip.id)) + '" aria-label="Seleccionar ' + escHtml(clip.title) + '"' + (selectedClipIds.has(String(clip.id)) ? ' checked' : '') + '>' +
                '</label>' +
                '<button type="button" data-rev-idx="' + idx + '" aria-label="Ir a Revisión" class="clips-rev-btn inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">' +
                  '<span class="material-symbols-outlined text-title-sm" aria-hidden="true">fact_check</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join('');

        clipsGrid.querySelectorAll('.clip-select-checkbox').forEach(function (checkbox) {
          checkbox.addEventListener('change', function () {
            const clipId = String(checkbox.dataset.clipId || '');
            if (checkbox.checked) selectedClipIds.add(clipId);
            else selectedClipIds.delete(clipId);
            syncClipSelectionUi();
          });
        });
        syncClipSelectionUi();

        clipsGrid.querySelectorAll('.clip-play-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const cIdx = Number(btn.dataset.clipIdx || 0);
            const target = clips[cIdx];
            if (!target) return;
            const video = btn.querySelector('.clip-video');
            const wasPlaying = !!target.playing;
            clipsGrid.querySelectorAll('.clip-video').forEach(function (v) { v.pause(); });
            clipsGrid.querySelectorAll('.clip-play-icon').forEach(function (ic) { ic.textContent = 'play_circle'; });
            clips.forEach(function (c) { c.playing = false; });
            target.playing = !wasPlaying;
            const iconEl = btn.querySelector('.clip-play-icon');
            if (iconEl) iconEl.textContent = target.playing ? 'pause_circle' : 'play_circle';
            if (video) {
              if (target.playing) {
                const played = video.play();
                if (played && played.catch) played.catch(function () {});
              } else {
                video.pause();
              }
            }
          });
        });

        clipsGrid.querySelectorAll('.clip-video').forEach(function (video) {
          video.addEventListener('ended', function () {
            video.pause();
          });
        });

        clipsGrid.querySelectorAll('.clips-nav-btn[data-view]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const cIdx = Number(btn.dataset.subIdx || 0);
            const target = clips[cIdx];
            if (target && folder) {
              openClipInPublicaciones(folder.id, cIdx, 'subtitles');
            }
          });
        });

        clipsGrid.querySelectorAll('.clips-rev-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const cIdx = Number(btn.dataset.revIdx || 0);
            if (folder) {
              openClipInPublicaciones(folder.id, cIdx, 'revision');
            }
          });
        });
      }

      const autoSubtitleTasks = new Map();
      const autoSubtitleAttempted = new Set();

      async function saveClipSubtitleCues(clip, cues) {
        const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify({ subtitleCues: cues }),
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok || !data.clip) throw new Error(data.error || 'No se pudieron guardar los subtítulos');
        clip.cues = Array.isArray(data.clip.subtitle_cues) ? data.clip.subtitle_cues : cues;
        clip.subtitlesBurnedAt = null;
        return data.clip;
      }

      function applyRenderedClip(clip, data) {
        if (!data || !data.clip) return;
        clip.fileUrl = data.clip.file_url || clip.fileUrl;
        clip.durationSec = Number(data.clip.duration_sec || clip.durationSec);
        clip.duration = fmtClipDuration(clip.durationSec);
        clip.playbackSpeed = clampClipSpeed(data.clip.playback_speed || 1);
        clip.subtitlesBurnedAt = data.burnedSubtitles
          ? (data.clip.subtitles_burned_at || new Date().toISOString())
          : (data.clip.subtitles_burned_at || null);
      }

      async function ensureAutoSubtitles(clip, forceBurn) {
        if (!clip || !clip.id) return;
        if (autoSubtitleTasks.has(clip.id)) return autoSubtitleTasks.get(clip.id);
        const task = (async function () {
          let bs = window.__brandSettings || null;
          if (!bs) {
            const brandRes = await fetch('/api/brand');
            if (!brandRes.ok) return;
            const brandData = await brandRes.json().catch(function () { return {}; });
            bs = brandData.settings || brandData.brand || {};
            window.__brandSettings = bs;
            window.__brandLogos = brandData.logos || [];
            window.__brandFrames = brandData.frames || [];
          }
          if (bs.subtitleAssign === false) return;
          const shouldAutoGenerate = bs.subtitleAutoGenerate === true;
          if (!forceBurn && !shouldAutoGenerate) return;
          if ((!Array.isArray(clip.cues) || clip.cues.length === 0) && shouldAutoGenerate) {
            if (autoSubtitleAttempted.has(clip.id) && !forceBurn) return;
            autoSubtitleAttempted.add(clip.id);
            const autoRes = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/subtitles/auto', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({
                language: bs.subtitleAutoLang || 'es',
                mode: bs.subtitleAutoMode || 'phrases',
                uppercase: bs.subtitleCaps === true,
              }),
            });
            const autoData = await autoRes.json().catch(function () { return {}; });
            if (!autoRes.ok) throw new Error(autoData.error || 'No se pudieron generar los subtítulos');
            if (!Array.isArray(autoData.cues) || autoData.cues.length === 0) return;
            await saveClipSubtitleCues(clip, autoData.cues);
          }
          if (!Array.isArray(clip.cues) || clip.cues.length === 0 || clip.subtitlesBurnedAt) return;
          const renderRes = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/render', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ playbackSpeed: clampClipSpeed(clip.playbackSpeed || 1), burnSubtitles: true }),
          });
          const renderData = await renderRes.json().catch(function () { return {}; });
          if (!renderRes.ok) throw new Error(renderData.error || 'No se pudieron integrar los subtítulos al clip');
          if (clip.cues.length > 0 && renderData.burnedSubtitles !== true) {
            throw new Error('El servidor terminó el render sin integrar los subtítulos al MP4.');
          }
          if (renderData.clip) {
            applyRenderedClip(clip, renderData);
            if (window.__pubCurrentClip && window.__pubCurrentClip.id === clip.id) {
              window.__pubCurrentClip.cues = clip.cues;
              window.__pubCurrentClip.fileUrl = clip.fileUrl;
              loadPubUnifiedControls();
              syncPubClipPreview();
            }
          }
        })();
        autoSubtitleTasks.set(clip.id, task);
        try {
          await task;
        } finally {
          autoSubtitleTasks.delete(clip.id);
        }
      }

      const autoClipTitleTasks = new Map();
      const autoClipTitleAttempted = new Set();
      let autoClipTitleQueue = Promise.resolve();

      function isGenericClipTitle(title) {
        const value = String(title || '').trim();
        return !value || /^clip(?:\s*#?\s*\d+)?$/i.test(value) || /\s[·-]\s*momento\s*\d+$/i.test(value);
      }

      function makeLocalClipTitle(cues, sourceName, index) {
        const text = (Array.isArray(cues) ? cues : [])
          .map(function (cue) { return String(cue && cue.text || '').replace(/\s+/g, ' ').trim(); })
          .filter(Boolean)
          .join(' ')
          .replace(/\b(este|eh|mmm|um)\b/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (text) {
          const sentence = (text.match(/[^.!?]+[.!?]?/) || [text])[0].trim();
          const phrase = sentence.split(/\s+/).slice(0, 9).join(' ').replace(/[“”"']/g, '').trim();
          if (phrase) {
            const hook = /\?/.test(phrase)
              ? 'La pregunta que enciende el momento'
              : /\b(no puede ser|incre[ií]ble|qu[eé]ee|wow|mira eso)\b/i.test(phrase)
                ? 'La reacción del momento'
                : 'El momento que tienes que ver';
            return hook + ': “' + phrase + (phrase.length >= sentence.length && /[.!?]$/.test(sentence) ? '' : '…') + '”';
          }
        }
        const safeSource = String(sourceName || 'Directo').replace(/\s+/g, ' ').trim();
        return 'Un momento de ' + safeSource + ' · clip ' + (Number(index) + 1);
      }

      async function ensureAutoClipTitle(clip, sourceName, index) {
        if (!clip || !clip.id || !isGenericClipTitle(clip.title)) return;
        if (autoClipTitleTasks.has(clip.id)) return autoClipTitleTasks.get(clip.id);
        if (autoClipTitleAttempted.has(clip.id)) return;
        autoClipTitleAttempted.add(clip.id);
        const task = autoClipTitleQueue.then(async function () {
          let cues = Array.isArray(clip.cues) ? clip.cues : [];
          if (cues.length === 0) {
            const response = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/subtitles/auto', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ language: 'es', mode: 'phrases', uppercase: false }),
            });
            const data = await response.json().catch(function () { return {}; });
            if (!response.ok) throw new Error(data.error || 'No se pudo generar el título local');
            cues = Array.isArray(data.cues) ? data.cues : [];
          }
          const generatedTitle = makeLocalClipTitle(cues, sourceName, index);
          const response = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ title: generatedTitle }),
          });
          const data = await response.json().catch(function () { return {}; });
          if (!response.ok || !data.clip) throw new Error(data.error || 'No se pudo guardar el título del clip');
          clip.title = String(data.clip.title || generatedTitle);
          renderClipsView();
          if (window.__pubCurrentClip && String(window.__pubCurrentClip.id) === String(clip.id)) {
            window.__pubCurrentClip.title = clip.title;
            const titleInput = document.getElementById('pub-title');
            if (titleInput && isGenericClipTitle(titleInput.value)) titleInput.value = clip.title;
            const revTitle = document.getElementById('pub-rev-title');
            if (revTitle) revTitle.value = clip.title;
          }
        });
        autoClipTitleQueue = task.catch(function () {});
        autoClipTitleTasks.set(clip.id, task);
        try {
          await task;
        } finally {
          autoClipTitleTasks.delete(clip.id);
        }
      }

      async function loadAllClips() {
        try {
          const res = await fetch('/api/clips?limit=100');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          const clips = (data.clips || []).filter(function (c) { return c.status !== 'failed' && c.review_status !== 'discarded'; });
          // La lista del servidor es la fuente de verdad: quita clips borrados o descartados.
          const playingById = new Map();
          clipFolders.forEach(function (f) {
            f.clips.forEach(function (c) { playingById.set(String(c.id), !!c.playing); });
            f.clips = [];
          });
          const validIds = new Set();
          clips.forEach(function (c) { validIds.add(String(c.id)); });
          Array.from(selectedClipIds).forEach(function (id) {
            if (!validIds.has(id)) selectedClipIds.delete(id);
          });
          clips.forEach(function (c) {
            const srcName = (c.source && c.source.name) || 'Fuente';
            const folder = ensureClipFolder(c.source_id, srcName);
            if (!folder) return;
            const mapped = {
              id: c.id,
              title: c.title || 'Clip',
              img: c.thumbnail_url || '',
              fileUrl: c.file_url,
              duration: fmtClipDuration(c.duration_sec),
              durationSec: c.duration_sec,
              trimStart: Number(c.trim_start_sec || 0),
              trimEnd: c.trim_end_sec != null ? Number(c.trim_end_sec) : null,
              playbackSpeed: Number(c.playback_speed || 1),
              notes: c.notes || '',
              reviewStatus: c.review_status || 'pending',
              cues: Array.isArray(c.subtitle_cues) ? c.subtitle_cues : [],
              subtitlesBurnedAt: c.subtitles_burned_at || null,
              playing: playingById.get(String(c.id)) || false,
            };
            folder.clips.push(mapped);
            void ensureAutoSubtitles(mapped, false).catch(function (error) {
              console.warn('No se pudieron preparar subtítulos automáticos:', error);
              const status = document.getElementById('pub-sub-save-status');
              if (status) {
                status.hidden = false;
                status.textContent = error && error.message ? error.message : 'No se pudieron preparar los subtítulos automáticos';
              }
            }).finally(function () {
              const mappedIndex = folder.clips.findIndex(function (item) { return String(item.id) === String(mapped.id); });
              void ensureAutoClipTitle(mapped, srcName, Math.max(0, mappedIndex)).catch(function (error) {
                console.warn('No se pudo generar automáticamente el título local:', error);
              });
            });
          });
          syncClipsFolderSelect();
          renderClipsView();
        } catch (e) {}
      }

      if (clipsFolderSelect) {
        clipsFolderSelect.addEventListener('change', renderClipsView);
      }
      if (clipsSelectAll) {
        clipsSelectAll.addEventListener('change', function () {
          const folder = clipFolders.find(function (f) { return f.id === (clipsFolderSelect ? clipsFolderSelect.value : ''); }) || null;
          (folder ? folder.clips : []).forEach(function (clip) {
            const id = String(clip.id || '');
            if (clipsSelectAll.checked) selectedClipIds.add(id);
            else selectedClipIds.delete(id);
          });
          if (clipsGrid) {
            clipsGrid.querySelectorAll('.clip-select-checkbox').forEach(function (checkbox) {
              checkbox.checked = selectedClipIds.has(String(checkbox.dataset.clipId || ''));
            });
          }
          syncClipSelectionUi();
        });
      }
      if (clipsPublishSelected) {
        clipsPublishSelected.addEventListener('click', function () {
          const selected = Array.from(selectedClipIds);
          const first = selected.length ? clipFolders.flatMap(function (folder) {
            return folder.clips.map(function (clip, index) { return { folder: folder, clip: clip, index: index }; });
          }).find(function (entry) { return String(entry.clip.id) === selected[0]; }) : null;
          if (!first) return;
          window.__kiuPendingBulkClipIds = selected;
          openClipInPublicaciones(first.folder.id, first.index);
          const titleInput = document.getElementById('pub-title');
          if (titleInput) titleInput.value = '';
          setPubNote(selected.length + ' clip(s) seleccionados. Elige destinos y pulsa Publicar para enviarlos juntos.', false);
        });
      }

      // Publicaciones: selector de carpeta/clip, vista previa 9:16, destinos, programación y cola
      const pubFolderSelect = document.getElementById('pub-folder-select');
      const pubClipSelect = document.getElementById('pub-clip-select');
      const pubPreviewImg = document.getElementById('pub-preview-img');
      const pubPreviewEmpty = document.getElementById('pub-preview-empty');
      const pubModeSelect = document.getElementById('pub-mode');
      const pubScheduleRow = document.getElementById('pub-schedule-row');
      const pubScheduleDt = document.getElementById('pub-schedule-dt');
      const pubSubmitLabel = document.getElementById('pub-submit-label');
      const formPublicarClip = document.getElementById('form-publicar-clip');
      const pubHistoryTbody = document.getElementById('pub-history-tbody');
      const pubQueue = [];
      let nextPubId = 1;

      const pubPreviewControls = document.getElementById('pub-preview-controls');
      const pubPreviewPlayBtn = document.getElementById('pub-preview-play-btn');
      const pubPreviewPlayIcon = document.getElementById('pub-preview-play-icon');
      const pubPreviewTime = document.getElementById('pub-preview-time');
      const pubPreviewSpeedPill = document.getElementById('pub-preview-speed-pill');
      const pubSpeedBadge = document.getElementById('pub-speed-badge');
      const pubSpeedDurationPreview = document.getElementById('pub-speed-duration-preview');
      const pubSpeedReset = document.getElementById('pub-speed-reset');
      const pubSpeedSlider = document.getElementById('pub-speed-slider');
      const pubSpeedInput = document.getElementById('pub-speed-input');
      const pubSpeedStatus = document.getElementById('pub-speed-status');
      const pubBtnApplySpeedRender = document.getElementById('pub-btn-apply-speed-render');
      const pubApplySpeedLabel = document.getElementById('pub-apply-speed-label');

      function clampClipSpeed(val) {
        const n = Number(val);
        if (!Number.isFinite(n)) return 1;
        return Math.min(4, Math.max(0.25, Math.round(n * 100) / 100));
      }

      function formatClipSpeed(speed) {
        return clampClipSpeed(speed).toFixed(2) + 'x';
      }

      function setPubSpeedStatus(message, tone) {
        if (!pubSpeedStatus) return;
        pubSpeedStatus.textContent = message;
        pubSpeedStatus.classList.remove(
          'text-light-error', 'dark:text-dark-error',
          'text-light-success', 'dark:text-dark-success',
          'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant'
        );
        if (tone === 'error') {
          pubSpeedStatus.classList.add('text-light-error', 'dark:text-dark-error');
        } else if (tone === 'success') {
          pubSpeedStatus.classList.add('text-light-success', 'dark:text-dark-success');
        } else {
          pubSpeedStatus.classList.add('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
        }
      }

      function applySpeedToPreviewVideo(speed) {
        const safe = clampClipSpeed(speed);
        const frame = document.getElementById('pub-preview-frame');
        const video = frame ? frame.querySelector('.pub-preview-video') : null;
        if (video) {
          try {
            video.playbackRate = safe;
            if ('preservesPitch' in video) video.preservesPitch = true;
          } catch (e) {}
        }
      }

      function syncPubSpeedUi(clip, overrideSpeed) {
        const hasClip = !!clip;
        const speed = clampClipSpeed(overrideSpeed !== undefined ? overrideSpeed : (clip && clip.playbackSpeed) || 1);
        const formatted = formatClipSpeed(speed);
        if (pubSpeedBadge) pubSpeedBadge.textContent = formatted;
        if (pubPreviewSpeedPill) pubPreviewSpeedPill.textContent = formatted;
        if (pubSpeedSlider) {
          pubSpeedSlider.value = String(speed);
          pubSpeedSlider.disabled = !hasClip;
        }
        if (pubSpeedInput) {
          if (document.activeElement !== pubSpeedInput) {
            pubSpeedInput.value = speed.toFixed(2);
          }
          pubSpeedInput.disabled = !hasClip;
        }
        if (pubSpeedReset) {
          pubSpeedReset.hidden = !hasClip || Math.abs(speed - 1) < 0.001;
          pubSpeedReset.disabled = !hasClip;
        }

        document.querySelectorAll('.pub-speed-preset').forEach(function (btn) {
          const preset = clampClipSpeed(btn.dataset.speed);
          const active = hasClip && Math.abs(preset - speed) < 0.001;
          btn.disabled = !hasClip;
          btn.setAttribute('aria-pressed', String(active));
          btn.classList.toggle('border-light-primary', active);
          btn.classList.toggle('dark:border-dark-primary', active);
          btn.classList.toggle('bg-light-primary/15', active);
          btn.classList.toggle('dark:bg-dark-primary/15', active);
          btn.classList.toggle('text-light-primary', active);
          btn.classList.toggle('dark:text-dark-primary', active);
          btn.classList.toggle('border-light-outline-variant/60', !active);
          btn.classList.toggle('dark:border-dark-outline-variant/60', !active);
          btn.classList.toggle('bg-light-surface-container-lowest/80', !active);
          btn.classList.toggle('dark:bg-dark-surface-container-lowest/80', !active);
          btn.classList.toggle('text-light-on-surface-variant', !active);
          btn.classList.toggle('dark:text-dark-on-surface-variant', !active);
        });

        const baseDur = clip && Number(clip.durationSec) > 0 ? Number(clip.durationSec) : 0;
        if (pubSpeedDurationPreview) {
          if (baseDur > 0) {
            const adjDur = baseDur / speed;
            pubSpeedDurationPreview.textContent = Math.abs(speed - 1) < 0.001
              ? ('Duración: ' + formatTime(baseDur))
              : ('Duración: ' + formatTime(baseDur) + ' → ' + formatTime(adjDur));
          } else {
            pubSpeedDurationPreview.textContent = 'Duración: --:--';
          }
        }

        if (pubBtnApplySpeedRender) {
          pubBtnApplySpeedRender.disabled = !(clip && clip.id && clip.fileUrl && Math.abs(speed - 1) >= 0.001);
        }

        applySpeedToPreviewVideo(speed);
      }

      function ensurePubPreviewVideo(frame) {
        if (!frame) return null;
        let video = frame.querySelector('.pub-preview-video');
        if (!video) {
          video = document.createElement('video');
          video.className = 'pub-preview-video w-full h-full object-cover';
          video.setAttribute('playsinline', '');
          video.loop = true;
          video.addEventListener('play', function () {
            if (pubPreviewPlayIcon) pubPreviewPlayIcon.textContent = 'pause';
          });
          video.addEventListener('pause', function () {
            if (pubPreviewPlayIcon) pubPreviewPlayIcon.textContent = 'play_arrow';
          });
          video.addEventListener('timeupdate', function () {
            const t = Number(video.currentTime || 0);
            const clipNow = window.__pubCurrentClip;
            const total = (clipNow && Number(clipNow.durationSec) > 0) ? Number(clipNow.durationSec) : Number(video.duration || 0);
            if (pubPreviewTime) {
              pubPreviewTime.textContent = total > 0 ? (formatTime(t) + ' / ' + formatTime(total)) : formatTime(t);
            }
            const scrub = document.getElementById('pub-sub-scrubber');
            const timeCur = document.getElementById('pub-sub-time-current');
            if (scrub && Number(scrub.max) > 0) scrub.value = String(Math.min(Number(scrub.max), t));
            if (timeCur) timeCur.textContent = formatTime(t);
            if (typeof applyPubSubtitleStyle === 'function') applyPubSubtitleStyle();
          });
          frame.insertBefore(video, pubPreviewEmpty);
        }
        return video;
      }

      function syncPubClipPreview() {
        if (!pubFolderSelect || !pubClipSelect || !pubPreviewImg || !pubPreviewEmpty) return;
        const folder = clipFolders.find(function (f) { return f.id === pubFolderSelect.value; }) || null;
        const clipIdx = parseInt(pubClipSelect.value, 10);
        const clip = folder && !isNaN(clipIdx) ? folder.clips[clipIdx] : null;
        const frame = document.getElementById('pub-preview-frame');
        let video = frame ? frame.querySelector('.pub-preview-video') : null;
        const speed = clampClipSpeed(clip && clip.playbackSpeed ? clip.playbackSpeed : 1);

        if (video && !video.paused) {
          try { video.pause(); } catch (e) {}
        }

        if (clip && clip.fileUrl && frame) {
          video = ensurePubPreviewVideo(frame);
          if (video.getAttribute('src') !== clip.fileUrl) {
            video.src = clip.fileUrl;
          }
          video.playbackRate = speed;
        }

        if (clip && clip.img) {
          pubPreviewImg.src = clip.img;
          pubPreviewImg.hidden = false;
          pubPreviewEmpty.hidden = true;
          if (video) video.hidden = true;
        } else if (clip && clip.fileUrl && video) {
          video.hidden = false;
          pubPreviewImg.hidden = true;
          pubPreviewEmpty.hidden = true;
        } else {
          pubPreviewImg.hidden = true;
          pubPreviewEmpty.hidden = false;
          if (video) video.hidden = true;
        }

        if (pubPreviewControls) {
          pubPreviewControls.hidden = !(clip && clip.fileUrl);
        }
        if (pubPreviewPlayIcon) pubPreviewPlayIcon.textContent = 'play_arrow';
        if (pubPreviewTime) {
          const total = clip && Number(clip.durationSec) > 0 ? Number(clip.durationSec) : 0;
          pubPreviewTime.textContent = total > 0 ? ('00:00 / ' + formatTime(total)) : '00:00';
        }
        if (pubPreviewSpeedPill) pubPreviewSpeedPill.textContent = formatClipSpeed(speed);
      }

      if (pubPreviewPlayBtn) {
        pubPreviewPlayBtn.addEventListener('click', function () {
          const frame = document.getElementById('pub-preview-frame');
          const clip = window.__pubCurrentClip;
          if (!frame || !clip || !clip.fileUrl) return;
          const video = ensurePubPreviewVideo(frame);
          if (!video) return;
          if (video.getAttribute('src') !== clip.fileUrl) video.src = clip.fileUrl;
          video.hidden = false;
          if (pubPreviewImg) pubPreviewImg.hidden = true;
          if (pubPreviewEmpty) pubPreviewEmpty.hidden = true;
          video.playbackRate = clampClipSpeed(clip.playbackSpeed || 1);
          if (video.paused) {
            const p = video.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            video.pause();
          }
        });
      }

      function syncPubClipSelect() {
        if (!pubFolderSelect || !pubClipSelect) return;
        const folder = clipFolders.find(function (f) { return f.id === pubFolderSelect.value; }) || null;
        const prev = pubClipSelect.value;
        pubClipSelect.innerHTML = '';
        if (!folder || folder.clips.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin clips disponibles';
          pubClipSelect.appendChild(opt);
        } else {
          folder.clips.forEach(function (c, i) {
            const opt = document.createElement('option');
            opt.value = String(i);
            opt.textContent = c.title + ' (' + c.duration + ')';
            pubClipSelect.appendChild(opt);
          });
          if (prev !== '' && folder.clips[Number(prev)]) {
            pubClipSelect.value = prev;
          } else {
            pubClipSelect.value = '0';
          }
        }
        syncPubClipPreview();
        loadPubUnifiedControls();
      }

      function syncPubSelectors() {
        if (!pubFolderSelect) return;
        const maxFolders = activePlan === 'kiu_pro' ? 6 : 3;
        const visibleFolders = clipFolders.slice(0, maxFolders);
        const prev = pubFolderSelect.value;
        pubFolderSelect.innerHTML = '';
        if (visibleFolders.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin carpetas disponibles';
          pubFolderSelect.appendChild(opt);
        } else {
          visibleFolders.forEach(function (f) {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.name + ' (' + f.clips.length + ')';
            pubFolderSelect.appendChild(opt);
          });
          const exists = visibleFolders.some(function (f) { return f.id === prev; });
          pubFolderSelect.value = exists ? prev : visibleFolders[0].id;
        }
        syncPubClipSelect();
      }

      function openClipInPublicaciones(folderId, clipIdx) {
        syncPubSelectors();
        if (pubFolderSelect) pubFolderSelect.value = folderId;
        syncPubClipSelect();
        if (pubClipSelect) pubClipSelect.value = String(clipIdx);
        syncPubClipPreview();
        loadPubUnifiedControls();
        switchView('publicaciones');
      }

      function loadPubUnifiedControls() {
        const folder = clipFolders.find(function (f) { return f.id === (pubFolderSelect ? pubFolderSelect.value : ''); }) || null;
        const clipIdx = pubClipSelect ? parseInt(pubClipSelect.value, 10) : NaN;
        const clip = folder && !isNaN(clipIdx) ? folder.clips[clipIdx] : null;
        if (!clip) {
          window.__pubCurrentClip = null;
          const subSection = document.getElementById('pub-subtitle-editor-section');
          if (subSection) subSection.hidden = true;
          const subOverlay = document.getElementById('pub-sub-overlay');
          if (subOverlay) subOverlay.hidden = true;
          syncPubSpeedUi(null, 1);
          setPubSpeedStatus('Selecciona un clip para ajustar la velocidad', 'neutral');
          return;
        }
        const subSection = document.getElementById('pub-subtitle-editor-section');
        if (subSection) subSection.hidden = false;
        const subOverlay = document.getElementById('pub-sub-overlay');
        if (subOverlay) subOverlay.hidden = false;

        // 1. PUBLICAR - Title/Description from clip
        const pubTitle = document.getElementById('pub-title');
        const pubDesc = document.getElementById('pub-description');
        if (pubTitle && !pubTitle.value) pubTitle.value = clip.title || '';
        if (pubDesc && !pubDesc.value) pubDesc.value = '';

        // 2. REVISIÓN
        const revTitle = document.getElementById('pub-rev-title');
        const revTrimStart = document.getElementById('pub-rev-trim-start');
        const revTrimEnd = document.getElementById('pub-rev-trim-end');
        const revNotes = document.getElementById('pub-rev-notes');
        const revStatusBadge = document.getElementById('pub-rev-status-badge');
        if (revTitle) revTitle.value = clip.title || '';
        if (revTrimStart) revTrimStart.value = clip.trimStart ?? 0;
        if (revTrimEnd) revTrimEnd.value = clip.trimEnd ?? (clip.durationSec || 0);
        if (revNotes) revNotes.value = clip.notes || '';
        if (revStatusBadge) {
          const st = clip.reviewStatus || 'pending';
          const labels = { pending: 'Pendiente', approved: 'Aprobado', discarded: 'Descartado' };
          const icons = { pending: 'pending', approved: 'check_circle', discarded: 'cancel' };
          revStatusBadge.innerHTML = '<span class="material-symbols-outlined text-title-sm" aria-hidden="true">' + (icons[st] || 'pending') + '</span><span>' + (labels[st] || st) + '</span>';
          revStatusBadge.className = 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded font-label text-label-sm ' +
            (st === 'approved' ? 'bg-light-success/15 dark:bg-dark-success/15 text-light-success dark:text-dark-success' :
             st === 'discarded' ? 'bg-light-error/15 dark:bg-dark-error/15 text-light-error dark:text-dark-error' :
             'bg-light-surface-container/80 dark:bg-dark-surface-container/80 text-light-on-surface-variant dark:text-dark-on-surface-variant');
        }

        // 3. SUBTÍTULOS - Timeline
        const subTimeTotal = document.getElementById('pub-sub-time-total');
        const subScrubber = document.getElementById('pub-sub-scrubber');
        if (subTimeTotal) subTimeTotal.textContent = formatTime(clip.durationSec || 60);
        if (subScrubber) { subScrubber.max = String(clip.durationSec || 60); subScrubber.value = '0'; }

        // Cues list
        const cuesList = document.getElementById('pub-sub-cues-list');
        const cues = Array.isArray(clip.cues) ? clip.cues : [];
        if (cuesList) {
          if (cues.length === 0) {
            cuesList.innerHTML = '<p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-md text-center">Sin líneas de subtítulos</p>';
          } else {
            cuesList.innerHTML = cues.map(function (c, i) {
              return '<div class="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80">' +
                '<span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant w-20 shrink-0">' + formatTime(c.start) + '</span>' +
                '<span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant w-20 shrink-0">' + formatTime(c.end) + '</span>' +
                '<span class="flex-1 text-light-on-surface dark:text-dark-on-surface truncate">' + escHtml(c.text) + '</span>' +
                '<button type="button" data-sub-del="' + i + '" class="px-gutter-sm py-gutter-xs text-light-error dark:text-dark-error hover:underline">Eliminar</button>' +
              '</div>';
            }).join('');
            cuesList.querySelectorAll('[data-sub-del]').forEach(function (btn) {
              btn.addEventListener('click', async function () {
                const idx = Number(btn.dataset.subDel);
                cues.splice(idx, 1);
                loadPubUnifiedControls();
                const clipNow = window.__pubCurrentClip;
                if (clipNow && clipNow.id) {
                  try {
                    await fetch('/api/clips/' + encodeURIComponent(clipNow.id), {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                      body: JSON.stringify({ subtitleCues: clipNow.cues || [] })
                    });
                  } catch (e) {}
                }
              });
            });
          }
        }

        window.__pubCurrentClip = clip;
        syncPubSpeedUi(clip);
        setPubSpeedStatus('Vista previa sincronizada', 'neutral');
        applyPubSubtitleStyle();
      }

      function formatTime(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
      }

      if (pubFolderSelect) {
        pubFolderSelect.addEventListener('change', syncPubClipSelect);
      }
      if (pubClipSelect) {
        pubClipSelect.addEventListener('change', function () {
          syncPubClipPreview();
          loadPubUnifiedControls();
        });
      }

      function setPlatformPressed(btn, next) {
        btn.setAttribute('aria-pressed', String(next));
        if (next) {
          btn.classList.remove('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60', 'bg-light-surface-container/70', 'dark:bg-dark-surface-container/70', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          btn.classList.add('border-light-primary', 'dark:border-dark-primary', 'bg-light-primary/15', 'dark:bg-dark-primary/15', 'text-light-primary', 'dark:text-dark-primary');
        } else {
          btn.classList.add('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60', 'bg-light-surface-container/70', 'dark:bg-dark-surface-container/70', 'text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
          btn.classList.remove('border-light-primary', 'dark:border-dark-primary', 'bg-light-primary/15', 'dark:bg-dark-primary/15', 'text-light-primary', 'dark:text-dark-primary');
        }
      }

      document.querySelectorAll('.pub-platform-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pressed = btn.getAttribute('aria-pressed') === 'true';
          const next = !pressed;
          if (next) {
            const pressedCount = document.querySelectorAll('.pub-platform-btn[aria-pressed="true"]').length;
            if (pressedCount >= pubMaxPlatforms()) {
              setPubNote(activePlan === 'kiu_pro'
                ? 'Tu plan Kiu Pro permite hasta 4 destinos por publicación.'
                : 'Tu plan Kiu permite hasta 2 destinos por publicación. Pásate a Kiu Pro para publicar en los 4.', true);
              return;
            }
          }
          setPlatformPressed(btn, next);
        });
      });

      // Revision actions
      const pubRevApprove = document.getElementById('pub-btn-rev-approve');
      const pubRevSubtitles = document.getElementById('pub-btn-rev-subtitles');
      const pubRevDiscard = document.getElementById('pub-btn-rev-discard');
      const pubRevTitle = document.getElementById('pub-rev-title');
      const pubRevTrimStart = document.getElementById('pub-rev-trim-start');
      const pubRevTrimEnd = document.getElementById('pub-rev-trim-end');
      const pubRevNotes = document.getElementById('pub-rev-notes');

      if (pubRevApprove) {
        pubRevApprove.addEventListener('click', async function () {
          const clip = window.__pubCurrentClip;
          if (!clip || !clip.id) return;
          pubRevApprove.disabled = true;
          try {
            const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({
                title: pubRevTitle ? pubRevTitle.value.trim() : clip.title,
                trimStartSec: pubRevTrimStart ? Number(pubRevTrimStart.value) || 0 : clip.trimStart,
                trimEndSec: pubRevTrimEnd ? Number(pubRevTrimEnd.value) || clip.durationSec : clip.trimEnd,
                playbackSpeed: clampClipSpeed(clip.playbackSpeed || 1),
                notes: pubRevNotes ? pubRevNotes.value.trim() : clip.notes,
                reviewStatus: 'approved'
              }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) throw new Error(data.error || 'No se pudo aprobar el clip');
            setPubNote('Clip aprobado y listo para publicar', false);
            loadAllClips();
            loadPubUnifiedControls();
          } catch (e) {
            setPubNote((e && e.message ? e.message : 'No se pudo aprobar el clip'), true);
          } finally {
            pubRevApprove.disabled = false;
          }
        });
      }



      async function savePubReviewFields() {
        const clip = window.__pubCurrentClip;
        if (!clip || !clip.id) return;
        try {
          const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({
              title: pubRevTitle ? pubRevTitle.value.trim() : clip.title,
              trimStartSec: pubRevTrimStart ? Number(pubRevTrimStart.value) || 0 : clip.trimStart,
              trimEndSec: pubRevTrimEnd ? Number(pubRevTrimEnd.value) || clip.durationSec : clip.trimEnd,
              playbackSpeed: clampClipSpeed(clip.playbackSpeed || 1),
              notes: pubRevNotes ? pubRevNotes.value : clip.notes,
            }),
          });
          const data = await res.json().catch(function () { return {}; });
          if (res.ok && data.clip) {
            clip.title = data.clip.title || clip.title;
            clip.trimStart = Number(data.clip.trim_start_sec || 0);
            clip.trimEnd = data.clip.trim_end_sec != null ? Number(data.clip.trim_end_sec) : clip.trimEnd;
            if (data.clip.playback_speed != null) clip.playbackSpeed = clampClipSpeed(data.clip.playback_speed);
            clip.notes = data.clip.notes || '';
            showRevMessage('Cambios guardados', false);
          } else if (!res.ok) {
            showRevMessage(data.error || 'No se pudieron guardar los cambios', true);
          }
        } catch (e) {}
      }
      [pubRevTitle, pubRevTrimStart, pubRevTrimEnd, pubRevNotes].forEach(function (el) {
        if (!el) return;
        el.addEventListener('change', savePubReviewFields);
      });

      let pubSpeedSaveSeq = 0;
      async function commitPubClipSpeed(nextSpeed) {
        const clip = window.__pubCurrentClip;
        const clamped = clampClipSpeed(nextSpeed);
        if (!clip) return;
        const prevSpeed = clampClipSpeed(clip.playbackSpeed || 1);
        clip.playbackSpeed = clamped;
        syncPubSpeedUi(clip, clamped);
        if (!clip.id) return;

        const seq = ++pubSpeedSaveSeq;
        setPubSpeedStatus('Guardando velocidad...', 'neutral');
        try {
          const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ playbackSpeed: clamped }),
          });
          const data = await res.json().catch(function () { return {}; });
          if (seq !== pubSpeedSaveSeq) return;
          if (!res.ok) {
            throw new Error(data.error || 'No se pudo guardar la velocidad');
          }
          if (data.clip && data.clip.playback_speed != null) {
            clip.playbackSpeed = clampClipSpeed(data.clip.playback_speed);
          }
          syncPubSpeedUi(clip, clip.playbackSpeed);
          setPubSpeedStatus('Velocidad guardada (' + formatClipSpeed(clip.playbackSpeed) + ')', 'success');
        } catch (err) {
          if (seq !== pubSpeedSaveSeq) return;
          clip.playbackSpeed = prevSpeed;
          syncPubSpeedUi(clip, prevSpeed);
          setPubSpeedStatus((err && err.message) ? err.message : 'No se pudo guardar la velocidad', 'error');
        }
      }

      document.querySelectorAll('.pub-speed-preset').forEach(function (btn) {
        btn.addEventListener('click', function () {
          commitPubClipSpeed(btn.dataset.speed);
        });
      });

      if (pubSpeedSlider) {
        pubSpeedSlider.addEventListener('input', function () {
          const clip = window.__pubCurrentClip;
          const speed = clampClipSpeed(pubSpeedSlider.value);
          if (clip) clip.playbackSpeed = speed;
          syncPubSpeedUi(clip, speed);
          setPubSpeedStatus('Vista previa a ' + formatClipSpeed(speed), 'neutral');
        });
        pubSpeedSlider.addEventListener('change', function () {
          commitPubClipSpeed(pubSpeedSlider.value);
        });
      }

      if (pubSpeedInput) {
        pubSpeedInput.addEventListener('input', function () {
          const raw = Number(pubSpeedInput.value);
          if (!Number.isFinite(raw) || raw < 0.25 || raw > 4) return;
          const speed = clampClipSpeed(raw);
          const clip = window.__pubCurrentClip;
          if (clip) clip.playbackSpeed = speed;
          syncPubSpeedUi(clip, speed);
          setPubSpeedStatus('Vista previa a ' + formatClipSpeed(speed), 'neutral');
        });
        pubSpeedInput.addEventListener('change', function () {
          const speed = clampClipSpeed(pubSpeedInput.value);
          pubSpeedInput.value = speed.toFixed(2);
          commitPubClipSpeed(speed);
        });
      }

      if (pubSpeedReset) {
        pubSpeedReset.addEventListener('click', function () {
          if (pubSpeedInput) pubSpeedInput.value = '1.00';
          commitPubClipSpeed(1);
        });
      }

      if (pubBtnApplySpeedRender) {
        pubBtnApplySpeedRender.addEventListener('click', async function () {
          const clip = window.__pubCurrentClip;
          if (!clip || !clip.id) return;
          const speed = clampClipSpeed(clip.playbackSpeed || 1);
          const hasUnburnedSubtitles = Array.isArray(clip.cues) && clip.cues.length > 0 && !clip.subtitlesBurnedAt;
          if (Math.abs(speed - 1) < 0.001 && !hasUnburnedSubtitles) return;

          pubBtnApplySpeedRender.disabled = true;
          if (pubApplySpeedLabel) pubApplySpeedLabel.textContent = 'Procesando MP4...';
          setPubSpeedStatus('Aplicando velocidad ' + formatClipSpeed(speed) + ' al video...', 'neutral');
          try {
            const res = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/render', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ playbackSpeed: speed, burnSubtitles: hasUnburnedSubtitles }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              throw new Error(data.error || 'No se pudo procesar el video');
            }
            if (hasUnburnedSubtitles && data.burnedSubtitles !== true) throw new Error('El servidor no integró los subtítulos al MP4.');
            if (data.clip) applyRenderedClip(clip, data);
            syncPubClipPreview();
            loadPubUnifiedControls();
            setPubSpeedStatus('Video exportado a ' + formatClipSpeed(speed), 'success');
          } catch (err) {
            setPubSpeedStatus((err && err.message) ? err.message : 'No se pudo procesar el video', 'error');
            syncPubSpeedUi(clip);
          } finally {
            if (pubApplySpeedLabel) pubApplySpeedLabel.textContent = 'Aplicar al video (MP4)';
          }
        });
      }
      if (pubRevDiscard) {
        pubRevDiscard.addEventListener('click', async function () {
          const clip = window.__pubCurrentClip;
          if (!clip || !clip.id) return;
          if (!confirm('¿Eliminar este clip? Esta acción no se puede deshacer.')) return;
          pubRevDiscard.disabled = true;
          try {
            const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) throw new Error(data.error || 'No se pudo eliminar el clip');
            window.__pubCurrentClip = null;
            setPubNote('Clip eliminado', false);
            loadAllClips();
            loadPubUnifiedControls();
          } catch (e) {
            setPubNote((e && e.message ? e.message : 'No se pudo eliminar el clip'), true);
          } finally {
            pubRevDiscard.disabled = false;
          }
        });
      }

      if (pubModeSelect && pubScheduleRow && pubSubmitLabel) {
        pubModeSelect.addEventListener('change', function () {
          const isSchedule = pubModeSelect.value === 'schedule';
          pubScheduleRow.hidden = !isSchedule;
          pubSubmitLabel.textContent = isSchedule ? 'Programar publicación' : 'Publicar ahora';
        });
      }

      function renderPubHistory() {
        if (!pubHistoryTbody) return;
        if (pubQueue.length === 0) {
          pubHistoryTbody.innerHTML = '<tr><td colspan="6" class="px-gutter-md py-gutter-xl text-center"><span data-design-text-token="body-md" class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin publicaciones registradas</span></td></tr>';
          return;
        }
        pubHistoryTbody.innerHTML = pubQueue.map(function (item) {
          const statusClass = item.status === 'Publicado'
            ? 'text-light-success dark:text-dark-success'
            : (item.status === 'Programado' || item.status === 'En cola' || item.status === 'Publicando' ? 'text-light-primary dark:text-dark-primary' : (item.status === 'Cancelado' || item.status === 'Falló' ? 'text-light-error dark:text-dark-error' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'));
          return '<tr class="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">' +
            '<td class="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">' + escHtml(item.title) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(item.folderName) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + (item.platforms || []).map(escHtml).join(', ') + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(item.when) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-label text-label-sm ' + statusClass + '">' + escHtml(item.status) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm text-right"><button type="button" data-pub-id="' + item.id + '" class="pub-cancel-btn font-label text-label-sm text-light-error dark:text-dark-error hover:underline">' + (item.status === 'Publicado' ? 'Quitar' : 'Cancelar') + '</button></td>' +
          '</tr>';
        }).join('');

        pubHistoryTbody.querySelectorAll('.pub-cancel-btn').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const id = btn.dataset.pubId;
            const idxAtStart = pubQueue.findIndex(function (q) { return String(q.id) === String(id); });
            if (idxAtStart < 0) return;
            const item = pubQueue[idxAtStart];
            if (item.status === 'Publicado') {
              pubQueue.splice(idxAtStart, 1);
              renderPubHistory();
              return;
            }
            btn.disabled = true;
            try {
              const res = await fetch('/api/publications/' + encodeURIComponent(id), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ status: 'canceled' }),
              });
              const data = await res.json().catch(function () { return {}; });
              if (!res.ok) throw new Error(data.error || 'No se pudo cancelar la publicación');
              const idx = pubQueue.findIndex(function (q) { return String(q.id) === String(id); });
              if (idx >= 0) pubQueue.splice(idx, 1);
            } catch (e) {
              setPubNote((e && e.message ? e.message : 'No se pudo cancelar la publicación'), true);
              btn.disabled = false;
              return;
            }
            renderPubHistory();
          });
        });
      }

      if (formPublicarClip) {
        formPublicarClip.addEventListener('submit', async function (e) {
          e.preventDefault();
          const pendingBulkIds = Array.isArray(window.__kiuPendingBulkClipIds)
            ? window.__kiuPendingBulkClipIds.map(String).filter(Boolean)
            : [];
          const bulkEntries = pendingBulkIds.map(function (id) {
            for (const folder of clipFolders) {
              const index = folder.clips.findIndex(function (candidate) { return String(candidate.id) === id; });
              if (index >= 0) return { folder: folder, clip: folder.clips[index], index: index };
            }
            return null;
          }).filter(Boolean);
          const folder = clipFolders.find(function (f) { return f.id === (pubFolderSelect ? pubFolderSelect.value : ''); }) || null;
          const clipIdx = pubClipSelect ? parseInt(pubClipSelect.value, 10) : NaN;
          const clip = folder && !isNaN(clipIdx) ? folder.clips[clipIdx] : null;
          const entries = pendingBulkIds.length ? bulkEntries : (clip && clip.id ? [{ folder: folder, clip: clip, index: clipIdx }] : []);
          if (entries.length === 0 || (pendingBulkIds.length && bulkEntries.length !== pendingBulkIds.length)) {
            setPubNote('Selecciona clips generados para publicar.', true);
            if (!pendingBulkIds.length && pubClipSelect) pubClipSelect.focus();
            return;
          }
          const titleInput = document.getElementById('pub-title');
          const descInput = document.getElementById('pub-description');
          const titleText = pendingBulkIds.length ? '' : ((titleInput && titleInput.value.trim()) || '');
          const platforms = Array.from(document.querySelectorAll('.pub-platform-btn[aria-pressed="true"]')).map(function (b) { return b.dataset.platform; });
          if (platforms.length === 0) {
            setPubNote('Elige al menos un destino de publicación.', true);
            return;
          }
          if (platforms.length > pubMaxPlatforms()) {
            setPubNote(activePlan === 'kiu_pro'
              ? 'Tu plan Kiu Pro permite hasta 4 destinos por publicación.'
              : 'Tu plan Kiu permite hasta 2 destinos por publicación. Pásate a Kiu Pro para publicar en los 4.', true);
            return;
          }

          const isSchedule = pubModeSelect && pubModeSelect.value === 'schedule';
          if (isSchedule && pubScheduleDt) {
            const nowMin = getLocalNowMin();
            pubScheduleDt.min = nowMin;
            if (!pubScheduleDt.value || pubScheduleDt.value < nowMin) {
              setPubNote('Elige una fecha y hora futura para programar.', true);
              return;
            }
          }

          const btnSubmit = document.getElementById('btn-pub-submit');
          const submitLabelBefore = pubSubmitLabel ? pubSubmitLabel.textContent : '';
          if (btnSubmit) btnSubmit.disabled = true;
          const successes = [];
          const failures = [];
          try {
            for (let i = 0; i < entries.length; i += 1) {
              const entry = entries[i];
              if (pubSubmitLabel) pubSubmitLabel.textContent = (isSchedule ? 'Programando ' : 'Publicando ') + (i + 1) + '/' + entries.length + '...';
              if (pendingBulkIds.length && isGenericClipTitle(entry.clip.title)) {
                try { await ensureAutoClipTitle(entry.clip, entry.folder.name, entry.index); } catch (e) {}
              }
              const perClipTitle = titleText || entry.clip.title || ('Clip ' + (entry.index + 1));
              try {
                const res = await fetch('/api/publications', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                  body: JSON.stringify({
                    clipId: entry.clip.id,
                    title: perClipTitle,
                    description: descInput ? descInput.value.trim() : '',
                    visibility: (document.getElementById('pub-visibility') || {}).value || 'Público',
                    platforms: platforms,
                    mode: isSchedule ? 'schedule' : 'now',
                    scheduledAt: isSchedule && pubScheduleDt ? new Date(pubScheduleDt.value).toISOString() : null,
                    autoPublish: pubAutoEnabled === true,
                    playbackSpeed: clampClipSpeed(entry.clip.playbackSpeed || 1),
                  }),
                });
                const data = await res.json().catch(function () { return {}; });
                if (!res.ok) throw new Error(data.error || 'No se pudo guardar la publicación');
                const p = data.publication || {};
                pubQueue.unshift({
                  id: p.id || ('pub-' + Date.now() + '-' + i),
                  title: p.title || perClipTitle,
                  folderName: p.folderName || entry.folder.name || 'General',
                  platforms: p.platforms && p.platforms.length ? p.platforms : platforms,
                  when: p.scheduledAt ? p.scheduledAt.replace('T', ' ').slice(0, 16) : (isSchedule ? (pubScheduleDt ? pubScheduleDt.value.replace('T', ' ') : 'Programado') : 'Inmediato'),
                  status: pubStatusLabel(p.status),
                });
                if (p.status === 'failed' || p.status === 'partial') failures.push(p.lastError || (perClipTitle + ': publicación fallida'));
                else successes.push(perClipTitle);
              } catch (err) {
                failures.push((entry.clip.title || ('Clip ' + (entry.index + 1))) + ': ' + (err && err.message ? err.message : 'error'));
              }
            }
            renderPubHistory();
            if (failures.length && successes.length) setPubNote(successes.length + ' publicación(es) procesadas; ' + failures.length + ' con error. ' + failures[0], true);
            else if (failures.length) setPubNote(failures[0], true);
            else setPubNote(successes.length + (isSchedule ? ' clip(s) programados.' : ' clip(s) enviados a publicación.'), false);
            window.__kiuPendingBulkClipIds = [];
            selectedClipIds.clear();
            renderClipsView();
            if (titleInput) titleInput.value = '';
            if (descInput) descInput.value = '';
            if (pubPlanNote) delete pubPlanNote.dataset.error;
            applyPubPlanLimits();
            loadPublications();
            document.querySelectorAll('.pub-platform-btn[aria-pressed="true"]').forEach(function (b) {
              setPlatformPressed(b, false);
            });
          } finally {
            if (pubSubmitLabel) pubSubmitLabel.textContent = submitLabelBefore || (isSchedule ? 'Programar publicación' : 'Publicar');
            if (btnSubmit) btnSubmit.disabled = false;
          }
        });
      }

      if (document.getElementById('pub-history-clear')) {
        document.getElementById('pub-history-clear').addEventListener('click', async function (event) {
          var btn = event.currentTarget;
          var originalText = btn.textContent;
          btn.disabled = true;
          btn.textContent = 'Eliminando...';
          try {
            // Obtener publicaciones actuales de la BD
            var res = await fetch('/api/publications');
            var data = await res.json().catch(function () { return {}; });
            var pubs = Array.isArray(data.publications) ? data.publications : [];
            // Eliminar cada una de la BD
            for (var i = 0; i < pubs.length; i++) {
              try {
                await fetch('/api/publications/' + encodeURIComponent(pubs[i].id), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
              } catch (e) {}
            }
            // Vaciar cola local y recargar
            pubQueue.length = 0;
            renderPubHistory();
            loadPublications();
            var noteEl = document.getElementById('pub-history-clear-note');
            if (noteEl) {
              noteEl.textContent = 'Historial eliminado de la base de datos';
              noteEl.hidden = false;
              setTimeout(function () { if (noteEl) noteEl.hidden = true; }, 2500);
            }
          } catch (e) {
            setPubNote('No se pudo limpiar el historial', true);
          } finally {
            btn.disabled = false;
            btn.textContent = originalText;
          }
        });
      }

      function pubStatusLabel(status) {
        if (status === 'scheduled') return 'Programado';
        if (status === 'publishing') return 'Publicando';
        if (status === 'published') return 'Publicado';
        if (status === 'partial') return 'Parcial';
        if (status === 'failed') return 'Falló';
        if (status === 'canceled') return 'Cancelado';
        return 'En cola';
      }

      async function loadPublications() {
        try {
          const res = await fetch('/api/publications');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          pubQueue.length = 0;
          (data.publications || []).forEach(function (p) {
            if (p.status === 'canceled') return;
            pubQueue.push({
              id: p.id,
              title: p.title || p.clipTitle || 'Publicación',
              folderName: p.folderName || 'General',
              platforms: p.platforms || [],
              when: p.scheduledAt ? p.scheduledAt.replace('T', ' ').slice(0, 16) : 'Inmediato',
              status: pubStatusLabel(p.status),
            });
          });
          renderPubHistory();
        } catch (e) {}
      }

      const pubPlanBadge = document.getElementById('pub-plan-badge');
      const pubPlanNote = document.getElementById('pub-plan-note');

      function pubMaxPlatforms() {
        return 4;
      }

      function setPubNote(message, isError) {
        if (!pubPlanNote) return;
        pubPlanNote.textContent = message;
        if (isError) pubPlanNote.dataset.error = '1';
        else delete pubPlanNote.dataset.error;
        pubPlanNote.classList.toggle('text-light-error', !!isError);
        pubPlanNote.classList.toggle('dark:text-dark-error', !!isError);
        pubPlanNote.classList.toggle('text-light-on-surface-variant', !isError);
        pubPlanNote.classList.toggle('dark:text-dark-on-surface-variant', !isError);
      }

      function applyPubPlanLimits() {
        const isKiuPro = activePlan === 'kiu_pro';
         if (pubPlanBadge) pubPlanBadge.textContent = isKiuPro ? 'Kiu Pro' : 'Kiu';
        const max = pubMaxPlatforms();
        document.querySelectorAll('.pub-platform-btn').forEach(function (b) {
          b.title = isKiuPro
            ? 'Incluido en tu plan Kiu Pro'
            : 'Tu plan Pro permite hasta 2 destinos por publicación';
        });
        const pressedBtns = Array.from(document.querySelectorAll('.pub-platform-btn[aria-pressed="true"]'));
        if (pressedBtns.length > max) {
          pressedBtns.slice(max).forEach(function (b) { setPlatformPressed(b, false); });
        }
        if (pubPlanNote && !pubPlanNote.dataset.error) {
          setPubNote(isKiuPro
            ? 'Tu plan Kiu Pro permite publicar en los 4 destinos a la vez.'
            : 'Tu plan Kiu permite hasta 2 destinos por publicación. Kiu Pro permite los 4.', false);
        }
        const autoSwitchEl = document.getElementById('pub-auto-switch');
        const nicheEl = document.getElementById('pub-niche-input');
        const channelsEl = document.getElementById('pub-ref-channels');
        const analyzeEl = document.getElementById('btn-pub-analyze');
        [autoSwitchEl, nicheEl, channelsEl, analyzeEl].forEach(function (el) {
          if (!el) return;
          el.disabled = !isKiuPro;
          el.classList.toggle('opacity-50', !isKiuPro);
          el.classList.toggle('pointer-events-none', !isKiuPro && el === autoSwitchEl);
        });
        if (autoSwitchEl) {
          autoSwitchEl.title = isKiuPro
            ? 'Publicación automática sin revisión'
            : 'Solo para cuentas Kiu Pro';
        }
        if (!isKiuPro && typeof setPubAutoEnabled === 'function') {
          setPubAutoEnabled(false);
        }
      }

      // Publicación automática inteligente (nicho + 4 a 6 canales de referencia)
      const pubAutoSwitch = document.getElementById('pub-auto-switch');
      const pubAutoThumb = document.getElementById('pub-auto-thumb');
      const pubNicheInput = document.getElementById('pub-niche-input');
      const pubRefChannelsInput = document.getElementById('pub-ref-channels');
      const btnPubAnalyze = document.getElementById('btn-pub-analyze');
      const pubRefStatus = document.getElementById('pub-ref-status');
      let pubAutoEnabled = false;
      const pubAutoConfig = {
        niche: '',
        channels: [],
        hashtags: ['#Viral', '#Shorts', '#Tendencias'],
        analyzed: false
      };

      function parseReferenceChannels(raw) {
        return String(raw || '')
          .split(',')
          .map(function (c) { return c.trim(); })
          .filter(function (c) { return c.length > 0; });
      }

      function setPubAutoEnabled(on) {
        pubAutoEnabled = !!on;
        if (!pubAutoSwitch || !pubAutoThumb) return;
        pubAutoSwitch.setAttribute('aria-checked', String(pubAutoEnabled));
        pubAutoSwitch.classList.toggle('bg-light-primary', pubAutoEnabled);
        pubAutoSwitch.classList.toggle('dark:bg-dark-primary', pubAutoEnabled);
        pubAutoSwitch.classList.toggle('bg-light-outline', !pubAutoEnabled);
        pubAutoSwitch.classList.toggle('dark:bg-dark-outline', !pubAutoEnabled);
        pubAutoThumb.classList.toggle('translate-x-5', pubAutoEnabled);pubAutoThumb.classList.toggle('translate-x-1', !(pubAutoEnabled));
      }

      async function savePubSettings(partial) {
        const payload = Object.assign({
          autoEnabled: pubAutoEnabled,
          niche: pubAutoConfig.niche,
          referenceChannels: pubAutoConfig.channels,
          autoHashtags: pubAutoConfig.hashtags,
          analyzed: pubAutoConfig.analyzed,
        }, partial || {});
        const res = await fetch('/api/pub-settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || 'No se pudo guardar la publicación automática');
        const s = data.settings || {};
        pubAutoConfig.niche = s.niche || '';
        pubAutoConfig.channels = Array.isArray(s.referenceChannels) ? s.referenceChannels : [];
        if (Array.isArray(s.autoHashtags) && s.autoHashtags.length) pubAutoConfig.hashtags = s.autoHashtags;
        pubAutoConfig.analyzed = !!s.analyzed;
        setPubAutoEnabled(s.autoEnabled === true);
        return s;
      }

      async function loadPubSettings() {
        try {
          const res = await fetch('/api/pub-settings');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          const s = data.settings || {};
          pubAutoConfig.niche = s.niche || '';
          pubAutoConfig.channels = Array.isArray(s.referenceChannels) ? s.referenceChannels : [];
          if (Array.isArray(s.autoHashtags) && s.autoHashtags.length) pubAutoConfig.hashtags = s.autoHashtags;
          pubAutoConfig.analyzed = !!s.analyzed;
          if (pubNicheInput) pubNicheInput.value = pubAutoConfig.niche;
          if (pubRefChannelsInput) pubRefChannelsInput.value = pubAutoConfig.channels.join(', ');
          setPubAutoEnabled(s.autoEnabled === true);
          if (typeof syncCfgAutoPubSwitch === 'function') syncCfgAutoPubSwitch();
          if (pubAutoConfig.analyzed && pubRefStatus) {
            pubRefStatus.textContent = 'Analizados ' + pubAutoConfig.channels.length + ' canales de referencia en "' + pubAutoConfig.niche + '". Patrones listos: ' + pubAutoConfig.hashtags.join(' ');
            pubRefStatus.classList.remove('text-light-error', 'dark:text-dark-error');
            pubRefStatus.classList.add('text-light-success', 'dark:text-dark-success');
          }
        } catch (e) {}
      }

      if (pubAutoSwitch && pubAutoThumb) {
        pubAutoSwitch.addEventListener('click', async function () {
          if (activePlan !== 'kiu_pro') {
            setPubNote('La publicación automática sin revisión es solo para cuentas Kiu Pro.', true);
            return;
          }
          const next = !pubAutoEnabled;
          setPubAutoEnabled(next);
          try {
            await savePubSettings({ autoEnabled: next });
          } catch (e) {
            setPubAutoEnabled(!next);
            setPubNote((e && e.message ? e.message : 'No se pudo guardar la publicación automática'), true);
          }
        });
      }

      if (btnPubAnalyze) {
        btnPubAnalyze.addEventListener('click', function () {
          const niche = pubNicheInput ? pubNicheInput.value.trim() : '';
          const channels = parseReferenceChannels(pubRefChannelsInput ? pubRefChannelsInput.value : '');
          if (channels.length < 4 || channels.length > 6) {
            if (pubRefStatus) {
              pubRefStatus.textContent = 'Ingresa entre 4 y 6 canales de referencia separados por coma para analizar patrones del nicho.';
              pubRefStatus.classList.remove('text-light-success', 'dark:text-dark-success');
              pubRefStatus.classList.add('text-light-error', 'dark:text-dark-error');
            }
            return;
          }
          const cleanNiche = niche || 'Contenido general';
          const nicheTag = '#' + cleanNiche.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]/g, '').slice(0, 18);
          pubAutoConfig.niche = cleanNiche;
          pubAutoConfig.channels = channels;
          pubAutoConfig.hashtags = [nicheTag, '#Tendencias', '#ClipDestacado', '#Shorts'];
          pubAutoConfig.analyzed = true;

          if (pubRefStatus) {
            pubRefStatus.textContent = 'Analizados ' + channels.length + ' canales de referencia en "' + cleanNiche + '". Patrones listos: ' + pubAutoConfig.hashtags.join(' ');
            pubRefStatus.classList.remove('text-light-error', 'dark:text-dark-error');
            pubRefStatus.classList.add('text-light-success', 'dark:text-dark-success');
          }
          savePubSettings().catch(function (e) {
            if (pubRefStatus) {
              pubRefStatus.textContent = (e && e.message ? e.message : 'No se pudo guardar el análisis');
              pubRefStatus.classList.remove('text-light-success', 'dark:text-dark-success');
              pubRefStatus.classList.add('text-light-error', 'dark:text-dark-error');
            }
          });
        });
      }

      function buildSmartMetadata(folderName, clipIndex) {
        const niche = pubAutoConfig.niche || folderName;
        const hooks = [
          'Momento clave en ' + niche,
          'Lo que nadie esperaba sobre ' + niche,
          'Punto decisivo de ' + folderName,
          'Análisis directo: ' + niche
        ];
        const title = hooks[clipIndex % hooks.length] + ' #' + (clipIndex + 1);
        const refNote = pubAutoConfig.analyzed
          ? 'Adaptado según ' + pubAutoConfig.channels.length + ' canales de referencia en ' + niche + ' (sin copiar).'
          : 'Generado automáticamente para ' + folderName + '.';
        const tags = pubAutoConfig.hashtags.join(' ');
        return {
          title: title,
          description: refNote + ' ' + tags
        };
      }

      applyPubPlanLimits();
      loadPubSettings();
      loadPublications();

      // Subtitles unified actions
      const pubFormAddSubtitle = document.getElementById('pub-form-add-subtitle');
      const pubSubCueStart = document.getElementById('pub-sub-cue-start');
      const pubSubCueEnd = document.getElementById('pub-sub-cue-end');
      const pubSubCueText = document.getElementById('pub-sub-cue-text');
      const pubBtnSaveSubtitles = document.getElementById('pub-btn-save-subtitles');
      const pubSubSaveStatus = document.getElementById('pub-sub-save-status');

      if (pubFormAddSubtitle) {
        pubFormAddSubtitle.addEventListener('submit', async function (e) {
          e.preventDefault();
          const clip = window.__pubCurrentClip;
          if (!clip) return;
          const start = parseTimeToSec(pubSubCueStart ? pubSubCueStart.value : '00:00');
          const end = parseTimeToSec(pubSubCueEnd ? pubSubCueEnd.value : '00:05');
          const text = pubSubCueText ? pubSubCueText.value.trim() : '';
          if (!text) return;
          if (!Array.isArray(clip.cues)) clip.cues = [];
          clip.cues.push({ start, end, text });
          clip.cues.sort(function (a, b) { return a.start - b.start; });
          loadPubUnifiedControls();
          const scrub = document.getElementById('pub-sub-scrubber');
          const timeCur = document.getElementById('pub-sub-time-current');
          if (scrub) scrub.value = String(start);
          if (timeCur) timeCur.textContent = formatTime(start);
          if (pubSubCueText) pubSubCueText.value = '';
          applyPubSubtitleStyle();
          if (clip.id) {
            try {
              const res = await fetch('/api/clips/' + encodeURIComponent(clip.id), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ subtitleCues: clip.cues })
              });
              const data = await res.json().catch(function () { return {}; });
              if (res.ok && data.clip) {
                clip.cues = Array.isArray(data.clip.subtitle_cues) ? data.clip.subtitle_cues : clip.cues;
                clip.subtitlesBurnedAt = null;
                loadPubUnifiedControls();
                if (pubSubSaveStatus) {
                  pubSubSaveStatus.hidden = false;
                  pubSubSaveStatus.textContent = 'Subtítulo guardado';
                  setTimeout(function () { if (pubSubSaveStatus) pubSubSaveStatus.hidden = true; }, 2000);
                }
              } else {
                setPubNote((data && data.error) ? data.error : 'No se pudo guardar el subtítulo', true);
              }
            } catch (err) {
              setPubNote('No se pudo guardar el subtítulo', true);
            }
          }
        });
      }

      function parseTimeToSec(str) {
        const parts = String(str).split(':').map(Number);
        if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
        if (parts.length === 3) return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
        return 0;
      }


      // Estilo de subtítulos (controles activos)
      const pubSubEditorSize = document.getElementById('pub-sub-editor-size');
      const pubSubEditorPosition = document.getElementById('pub-sub-editor-position');
      const pubSubEditorColor = document.getElementById('pub-sub-editor-color');
      const pubSubEditorColorValue = document.getElementById('pub-sub-editor-color-value');
      const pubSubEditorCaps = document.getElementById('pub-sub-editor-caps');
      const pubSubEditorCapsThumb = document.getElementById('pub-sub-editor-caps-thumb');
      const pubSubScrubber = document.getElementById('pub-sub-scrubber');
      const pubSubTimeCurrent = document.getElementById('pub-sub-time-current');

      function getPubActiveCueText() {
        const clip = window.__pubCurrentClip;
        if (!clip || !Array.isArray(clip.cues) || !clip.cues.length) return '';
        const scrub = document.getElementById('pub-sub-scrubber');
        const t = scrub ? (Number(scrub.value) || 0) : 0;
        const cue = clip.cues.find(function (c) { return t >= Number(c.start || 0) && t <= Number(c.end || 0); });
        if (cue) return String(cue.text || '');
        // si no hay cue en el tiempo actual, muestra la primera
        return String((clip.cues[0] && clip.cues[0].text) || '');
      }

      function subtitleFontFamily(fontClass) {
        if (fontClass.includes('font-condensed')) return 'Impact, Haettenschweiler, "Arial Narrow", sans-serif';
        if (fontClass.includes('font-serif-elegant')) return 'Georgia, "Times New Roman", serif';
        if (fontClass.includes('font-typewriter') || fontClass.includes('font-digital') || fontClass.includes('font-mono-clean')) return '"Courier New", Courier, monospace';
        if (fontClass.includes('font-rounded')) return '"Trebuchet MS", Arial, sans-serif';
        if (fontClass.includes('font-classic-serif')) return '"Times New Roman", Times, serif';
        if (fontClass.includes('font-geometric')) return '"Century Gothic", "Trebuchet MS", sans-serif';
        if (fontClass.includes('font-slab')) return 'Rockwell, "Roboto Slab", Georgia, serif';
        if (fontClass.includes('font-script')) return '"Brush Script MT", "Segoe Script", cursive';
        if (fontClass.includes('font-humanist')) return '"Gill Sans", "Trebuchet MS", sans-serif';
        if (fontClass.includes('font-sans-heavy')) return '"Arial Black", Arial, sans-serif';
        return 'Arial, sans-serif';
      }

      function normalizeSubtitleFontClass(fontClass) {
        const legacyFontMap = {
          'font-headline font-bold': 'font-sans-heavy font-bold',
          'font-display italic uppercase tracking-wider': 'font-condensed font-bold uppercase anim-pop',
          'font-mono tracking-tight': 'font-typewriter tracking-wider anim-typewriter',
          'font-title font-semibold': 'font-rounded font-bold',
          'font-headline italic font-bold uppercase': 'font-serif-elegant italic font-bold anim-fade',
          'font-body tracking-widest': 'font-digital uppercase tracking-widest',
          'font-display font-bold': 'font-slab font-bold',
          'font-title italic uppercase': 'font-classic-serif italic',
          'font-mono uppercase': 'font-mono-clean font-bold uppercase anim-fade',
          'font-headline tracking-tight': 'font-geometric font-bold uppercase anim-rise',
          'font-display italic': 'font-script italic',
          'font-body font-semibold': 'font-humanist font-semibold',
          'font-serif-elegant italic font-bold anim-fade color-split-yellow-white': 'font-serif-elegant italic font-bold anim-fade',
          'font-slab font-bold color-split-yellow-white': 'font-slab font-bold',
          'font-humanist font-semibold color-split-yellow-white': 'font-humanist font-semibold'
        };
        return legacyFontMap[fontClass] || fontClass || 'font-sans-heavy font-bold';
      }

      function setSubtitleColorMarkup(element, text, fontClass, paletteColor) {
        if (!element) return;
        const value = String(text || '');
        const twoTone = fontClass.includes('color-split-yellow-palette') || fontClass.includes('color-split-yellow-white');
        if (!twoTone) {
          element.textContent = value;
          return;
        }
        const selectedColor = /^#[0-9a-f]{6}$/i.test(String(paletteColor || '')) ? String(paletteColor) : '#D3BBFF';
        let first = '';
        let second = '';
        const explicit = value.match(/^([\s\S]*?)\s*\/\s*([\s\S]*)$/);
        if (explicit) {
          first = explicit[1];
          second = explicit[2];
        } else {
          const phrase = value.match(/^([\s\S]*?[.!?;,:])\s+([\s\S]+)$/);
          if (phrase) {
            first = phrase[1];
            second = phrase[2];
          } else {
            const words = value.trim().split(/\s+/);
            if (words.length > 1) {
              const splitAt = Math.ceil(words.length / 2);
              first = words.slice(0, splitAt).join(' ');
              second = words.slice(splitAt).join(' ');
            } else {
              const chars = Array.from(value);
              const splitAt = Math.max(1, Math.ceil(chars.length / 2));
              first = chars.slice(0, splitAt).join('');
              second = chars.slice(splitAt).join('');
            }
          }
        }
        element.replaceChildren();
        const yellow = document.createElement('span');
        yellow.style.color = '#FFD54F';
        yellow.textContent = first;
        const palette = document.createElement('span');
        palette.style.color = selectedColor;
        palette.textContent = second;
        element.append(yellow, document.createTextNode(' '), palette);
      }

      function playSubtitleMotion(element, fontClass, text, force) {
        if (!element) return;
        const motion = fontClass.includes('anim-pop') ? 'pop'
          : fontClass.includes('anim-rise') ? 'rise'
            : fontClass.includes('anim-fade') ? 'fade'
              : fontClass.includes('anim-typewriter') ? 'typewriter' : 'none';
        const key = motion + ':' + String(text || '');
        if (!force && element.dataset.subtitleMotionKey === key) return;
        element.dataset.subtitleMotionKey = key;
        if (element.__subtitleMotion) element.__subtitleMotion.cancel();
        if (motion === 'none' || !element.animate) return;
        const frames = motion === 'pop'
          ? [{ opacity: 0, scale: '.68' }, { opacity: 1, scale: '1' }]
          : motion === 'rise'
            ? [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }]
            : motion === 'typewriter'
              ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]
              : [{ opacity: 0 }, { opacity: 1 }];
        element.__subtitleMotion = element.animate(frames, {
          duration: motion === 'typewriter' ? Math.max(450, String(text || '').length * 32) : 420,
          easing: motion === 'typewriter' ? 'steps(18, end)' : 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both'
        });
      }

      function applyPubSubtitleStyle() {
        const overlay = document.getElementById('pub-sub-overlay');
        if (!overlay) return;
        const size = pubSubEditorSize ? Number(pubSubEditorSize.value) || 18 : 18;
        const color = pubSubEditorColor ? pubSubEditorColor.value : '#D3BBFF';
        const caps = pubSubEditorCaps ? pubSubEditorCaps.getAttribute('aria-checked') === 'true' : false;
        overlay.style.fontSize = size + 'px';
        overlay.style.color = color;
        overlay.style.textTransform = caps ? 'uppercase' : 'none';
        const fontClass = normalizeSubtitleFontClass(String((window.__brandSettings || {}).subtitleFontClass || 'font-sans-heavy font-bold'));
        overlay.style.fontFamily = subtitleFontFamily(fontClass);
        overlay.style.fontWeight = fontClass.includes('bold') || fontClass.includes('semibold') ? '700' : '500';
        overlay.style.fontStyle = fontClass.includes('italic') ? 'italic' : 'normal';
        overlay.style.letterSpacing = fontClass.includes('widest') ? '.12em'
          : fontClass.includes('wider') ? '.08em'
            : fontClass.includes('tight') ? '-.03em' : 'normal';
        if (fontClass.includes('uppercase')) overlay.style.textTransform = 'uppercase';
        const pos = pubSubEditorPosition ? pubSubEditorPosition.value : 'center';
        overlay.style.top = pos === 'start' ? '10%' : pos === 'end' ? '' : '50%';
        overlay.style.bottom = pos === 'end' ? '10%' : '';
        overlay.style.transform = pos === 'center' ? 'translate(-50%, -50%)' : 'translateX(-50%)';
        if (pubSubEditorColorValue) pubSubEditorColorValue.textContent = String(color).toUpperCase();
        const activeText = getPubActiveCueText();
        const hasCues = clipHasCues();
        const subtitleText = activeText || (hasCues ? '' : 'Subtítulo de ejemplo');
        setSubtitleColorMarkup(overlay, subtitleText, fontClass, color);
        overlay.hidden = hasCues ? !activeText : false;
        playSubtitleMotion(overlay, fontClass, overlay.textContent, false);
      }

      function clipHasCues() {
        const clip = window.__pubCurrentClip;
        return !!(clip && Array.isArray(clip.cues) && clip.cues.length);
      }

      function loadPubSubtitleStyleFromBrand() {
        const bs = window.__brandSettings || {};
        if (pubSubEditorSize && bs.subtitleSize) pubSubEditorSize.value = String(bs.subtitleSize);
        if (pubSubEditorPosition && bs.subtitlePosition) pubSubEditorPosition.value = bs.subtitlePosition;
        if (pubSubEditorColor && bs.subtitleColor) pubSubEditorColor.value = bs.subtitleColor;
        if (pubSubEditorCaps) {
          const on = !!bs.subtitleCaps;
          pubSubEditorCaps.setAttribute('aria-checked', String(on));
          pubSubEditorCaps.classList.toggle('bg-light-primary', on);
          pubSubEditorCaps.classList.toggle('dark:bg-dark-primary', on);
          pubSubEditorCaps.classList.toggle('bg-light-outline', !on);
          pubSubEditorCaps.classList.toggle('dark:bg-dark-outline', !on);
          if (pubSubEditorCapsThumb) {
            pubSubEditorCapsThumb.style.transform = on ? 'translateX(20px)' : 'translateX(0px)';
          }
        }
        applyPubSubtitleStyle();
      }

      let pubSubtitleStyleSaveQueue = Promise.resolve();
      function savePubSubtitleStyle() {
        const payload = {
          subtitleSize: pubSubEditorSize ? Number(pubSubEditorSize.value) || 18 : 18,
          subtitlePosition: pubSubEditorPosition ? pubSubEditorPosition.value : 'center',
          subtitleColor: pubSubEditorColor ? pubSubEditorColor.value : '#D3BBFF',
          subtitleCaps: pubSubEditorCaps ? pubSubEditorCaps.getAttribute('aria-checked') === 'true' : false,
          subtitleAssign: true
        };
        window.__brandSettings = Object.assign({}, window.__brandSettings || {}, payload);
        applyPubSubtitleStyle();
        pubSubtitleStyleSaveQueue = pubSubtitleStyleSaveQueue.catch(function () {}).then(async function () {
          const res = await fetch('/api/brand', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify(window.__brandSettings)
          });
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok) throw new Error(data.error || 'No se pudo guardar el estilo de subtítulos');
          return data;
        });
        return pubSubtitleStyleSaveQueue;
      }

      [pubSubEditorSize, pubSubEditorPosition, pubSubEditorColor].forEach(function (el) {
        if (!el) return;
        el.addEventListener('input', function () { applyPubSubtitleStyle(); savePubSubtitleStyle(); });
        el.addEventListener('change', function () { applyPubSubtitleStyle(); savePubSubtitleStyle(); });
      });
      if (pubSubEditorCaps) {
        pubSubEditorCaps.addEventListener('click', function () {
          const next = pubSubEditorCaps.getAttribute('aria-checked') !== 'true';
          pubSubEditorCaps.setAttribute('aria-checked', String(next));
          pubSubEditorCaps.classList.toggle('bg-light-primary', next);
          pubSubEditorCaps.classList.toggle('dark:bg-dark-primary', next);
          pubSubEditorCaps.classList.toggle('bg-light-outline', !next);
          pubSubEditorCaps.classList.toggle('dark:bg-dark-outline', !next);
          if (pubSubEditorCapsThumb) pubSubEditorCapsThumb.style.transform = next ? 'translateX(20px)' : 'translateX(0px)';
          applyPubSubtitleStyle(); savePubSubtitleStyle();
        });
      }
      if (pubSubScrubber) {
        pubSubScrubber.addEventListener('input', function () {
          if (pubSubTimeCurrent) pubSubTimeCurrent.textContent = formatTime(Number(pubSubScrubber.value) || 0);
          const frame = document.getElementById('pub-preview-frame');
          const video = frame ? frame.querySelector('.pub-preview-video') : null;
          if (video) try { video.currentTime = Number(pubSubScrubber.value) || 0; } catch (e) {}
          applyPubSubtitleStyle();
        });
      }
      // cargar estilo guardado al entrar
      fetch('/api/brand').then(function(r){return r.ok?r.json():null;}).then(function(data){
        const settings = data && (data.settings || data.brand);
        if (settings) {
          window.__brandSettings = settings;
          window.__brandLogos = Array.isArray(data.logos) ? data.logos : [];
          window.__brandFrames = [
            { id: 'default-1', name: 'Marco 1', src: '/marcos/marco-1.png', type: 'default' },
            { id: 'default-2', name: 'Marco 2', src: '/marcos/marco-2.png', type: 'default' },
            { id: 'default-3', name: 'Marco 3', src: '/marcos/marco-3.png', type: 'default' },
          ].concat((Array.isArray(data.frames) ? data.frames : []).map(function (frame) {
            return Object.assign({}, frame, { src: frame.src || frame.signedUrl });
          }));
          loadPubSubtitleStyleFromBrand();
          if (window.__pubCurrentClip) syncPubClipPreview();
        }
      }).catch(function(){});
      const pubBtnAutoSubtitles = document.getElementById('pub-btn-auto-subtitles');
      const pubAutoSubLabel = document.getElementById('pub-auto-sub-label');
      if (pubBtnAutoSubtitles) {
        pubBtnAutoSubtitles.addEventListener('click', async function () {
          const clip = window.__pubCurrentClip;
          if (!clip || !clip.id) {
            setPubNote('Selecciona un clip para generar subtítulos por voz.', true);
            return;
          }
          pubBtnAutoSubtitles.disabled = true;
          if (pubAutoSubLabel) pubAutoSubLabel.textContent = 'Transcribiendo voz...';
          try {
            const bs = window.__brandSettings || {};
            const res = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/subtitles/auto', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({
                language: bs.subtitleAutoLang || 'es',
                mode: bs.subtitleAutoMode || 'phrases',
                uppercase: pubSubEditorCaps ? pubSubEditorCaps.getAttribute('aria-checked') === 'true' : !!bs.subtitleCaps,
              }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) throw new Error(data.error || 'No se pudieron generar los subtítulos');
            if (Array.isArray(data.cues) && data.cues.length > 0) {
              await saveClipSubtitleCues(clip, data.cues);
              loadPubUnifiedControls();
              if (pubSubSaveStatus) {
                pubSubSaveStatus.hidden = false;
                pubSubSaveStatus.textContent = 'Generados ' + data.cues.length + ' subtítulos por voz';
                setTimeout(function () { if (pubSubSaveStatus) pubSubSaveStatus.hidden = true; }, 3500);
              }
            } else {
              setPubNote(data.message || 'No se detectó voz hablada en este clip.', false);
            }
          } catch (e) {
            setPubNote((e && e.message ? e.message : 'No se pudieron generar los subtítulos por voz'), true);
          } finally {
            pubBtnAutoSubtitles.disabled = false;
            if (pubAutoSubLabel) pubAutoSubLabel.textContent = 'Auto-generar por voz';
          }
        });
      }
      if (pubBtnSaveSubtitles) {
        pubBtnSaveSubtitles.addEventListener('click', async function () {
          const clip = window.__pubCurrentClip;
          if (!clip || !clip.id) {
            if (pubSubSaveStatus) {
              pubSubSaveStatus.hidden = false;
              pubSubSaveStatus.textContent = 'Selecciona un clip antes de guardar';
              pubSubSaveStatus.classList.remove('text-light-success', 'dark:text-dark-success');
              pubSubSaveStatus.classList.add('text-light-error', 'dark:text-dark-error');
            }
            return;
          }
          pubBtnSaveSubtitles.disabled = true;
          if (pubSubSaveStatus) {
            pubSubSaveStatus.hidden = false;
            pubSubSaveStatus.textContent = 'Guardando subtítulos…';
            pubSubSaveStatus.classList.remove('text-light-error', 'dark:text-dark-error');
            pubSubSaveStatus.classList.add('text-light-success', 'dark:text-dark-success');
          }
          try {
            await savePubSubtitleStyle();
            await saveClipSubtitleCues(clip, clip.cues || []);
            if (Array.isArray(clip.cues) && clip.cues.length > 0) {
              const renderRes = await fetch('/api/clips/' + encodeURIComponent(clip.id) + '/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ playbackSpeed: clampClipSpeed(clip.playbackSpeed || 1), burnSubtitles: true }),
              });
              const renderData = await renderRes.json().catch(function () { return {}; });
              if (!renderRes.ok) throw new Error(renderData.error || 'No se pudieron integrar los subtítulos al video');
              if (renderData.burnedSubtitles !== true) throw new Error('El servidor no integró los subtítulos al MP4.');
              applyRenderedClip(clip, renderData);
              syncPubClipPreview();
            }
            if (pubSubSaveStatus) {
              pubSubSaveStatus.hidden = false;
              pubSubSaveStatus.textContent = clip.cues && clip.cues.length ? 'Guardados e integrados al MP4' : 'Guardado';
              pubSubSaveStatus.classList.remove('text-light-error', 'dark:text-dark-error');
              pubSubSaveStatus.classList.add('text-light-success', 'dark:text-dark-success');
              setTimeout(function () { if (pubSubSaveStatus) pubSubSaveStatus.hidden = true; }, 2000);
            }
            loadAllClips();
          } catch (e) {
            const message = e && e.message ? e.message : 'No se pudieron guardar los subtítulos';
            if (pubSubSaveStatus) {
              pubSubSaveStatus.hidden = false;
              pubSubSaveStatus.textContent = message;
              pubSubSaveStatus.classList.remove('text-light-success', 'dark:text-dark-success');
              pubSubSaveStatus.classList.add('text-light-error', 'dark:text-dark-error');
            }
            setPubNote(message, true);
          } finally {
            pubBtnSaveSubtitles.disabled = false;
          }
        });
      }

      // Calendario independiente por carpeta
      const calFolderSelect = document.getElementById('cal-folder-select');
      const calFolderActiveSwitch = document.getElementById('cal-folder-active-switch');
      const calFolderActiveThumb = document.getElementById('cal-folder-active-thumb');
      const calClipSelect = document.getElementById('cal-clip-select');
      const calTime = document.getElementById('cal-time');
      const calSelectedDateLabel = document.getElementById('cal-selected-date-label');
      const calPlatformSelect = document.getElementById('cal-platform-select');
      const formCalSchedule = document.getElementById('form-cal-schedule');
      const calMonthLabel = document.getElementById('cal-month-label');
      const calPrevMonth = document.getElementById('cal-prev-month');
      const calNextMonth = document.getElementById('cal-next-month');
      const calGrid = document.getElementById('cal-grid');
      const calScheduleList = document.getElementById('cal-schedule-list');
      const calScheduleCount = document.getElementById('cal-schedule-count');
      let calViewDate = new Date(2026, 11, 1);
      let nextCalItemId = 1;
      const monthNamesEs = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

      function getSelectedCalFolder() {
        if (!calFolderSelect) return null;
        return clipFolders.find(function (f) { return f.id === calFolderSelect.value; }) || null;
      }

      function syncCalFolderToggleUI(folder) {
        if (!calFolderActiveSwitch || !calFolderActiveThumb) return;
        const active = Boolean(folder && folder.calActive);
        calFolderActiveSwitch.setAttribute('aria-checked', String(active));
        if (active) {
          calFolderActiveSwitch.classList.remove('bg-light-outline', 'dark:bg-dark-outline');
          calFolderActiveSwitch.classList.add('bg-light-primary', 'dark:bg-dark-primary');
          calFolderActiveThumb.classList.add('translate-x-5');calFolderActiveThumb.classList.remove('translate-x-1');
        } else {
          calFolderActiveSwitch.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
          calFolderActiveSwitch.classList.add('bg-light-outline', 'dark:bg-dark-outline');
          calFolderActiveThumb.classList.remove('translate-x-5');calFolderActiveThumb.classList.add('translate-x-1');
        }
      }

      function showCalError(message) {
        const el = document.getElementById('cal-form-error');
        if (!el) return;
        el.textContent = message;
        el.hidden = false;
        if (el._calTimer) clearTimeout(el._calTimer);
        el._calTimer = setTimeout(function () { el.hidden = true; }, 3200);
      }

      function isoToLocalDt(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return d.getFullYear() + '-' + m + '-' + day + 'T' + hh + ':' + mm;
      }

      function applyCalPlanGating() {
        const isKiuPro = activePlan === 'kiu_pro';
        if (calFolderActiveSwitch) {
          calFolderActiveSwitch.disabled = !isKiuPro;
          calFolderActiveSwitch.classList.toggle('opacity-50', !isKiuPro);
          calFolderActiveSwitch.title = isKiuPro
            ? 'Auto-publicación de esta carpeta'
            : 'Solo para cuentas Kiu Pro';
        }
        if (!isKiuPro) {
          const folder = getSelectedCalFolder();
          if (folder && folder.calActive) {
            folder.calActive = false;
            syncCalFolderToggleUI(folder);
            renderCalList();
          }
        }
      }

      async function loadCalendar() {
        try {
          const res = await fetch('/api/calendar');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          clipFolders.forEach(function (f) { f.calSchedule = []; });
          (data.folderSettings || []).forEach(function (s) {
            const folder = clipFolders.find(function (f) { return f.id === s.sourceId; });
            if (folder) folder.calActive = s.autoActive === true;
          });
          (data.entries || []).forEach(function (entry) {
            if (!entry.sourceId) return;
            const folder = ensureClipFolder(entry.sourceId, entry.sourceName || 'Carpeta');
            if (!folder) return;
            folder.calSchedule.push({
              id: entry.id,
              clipId: entry.clipId || null,
              clipTitle: entry.clipTitle || 'Clip',
              datetime: isoToLocalDt(entry.scheduledAt || ''),
              platform: entry.platform || '',
              status: entry.status || 'scheduled',
            });
          });
          clipFolders.forEach(function (f) {
            f.calSchedule.sort(function (a, b) { return String(a.datetime).localeCompare(String(b.datetime)); });
          });
          syncCalSelectors();
        } catch (e) {}
      }

      function getLocalNowMin() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        return y + '-' + m + '-' + d + 'T' + hh + ':' + mm;
      }

      function getTodayDateKey() {
        const now = new Date();
        return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      }

      let calSelectedDate = getTodayDateKey();

      function syncDatetimeMins() {
        const nowMin = getLocalNowMin();
        if (pubScheduleDt) pubScheduleDt.min = nowMin;
        if (calSelectedDateLabel) calSelectedDateLabel.textContent = calSelectedDate;
        if (calTime) {
          if (calSelectedDate === getTodayDateKey()) {
            calTime.min = nowMin.slice(11, 16);
            if (!calTime.value || calTime.value < calTime.min) calTime.value = calTime.min;
          } else {
            calTime.removeAttribute('min');
            if (!calTime.value) calTime.value = '09:00';
          }
        }
      }
      syncDatetimeMins();
      if (calTime) calTime.addEventListener('focus', syncDatetimeMins);
      if (pubScheduleDt) pubScheduleDt.addEventListener('focus', syncDatetimeMins);

      function renderCalGrid() {
        if (!calGrid || !calMonthLabel) return;
        const now = new Date();
        const year = calViewDate.getFullYear();
        const month = calViewDate.getMonth();
        calMonthLabel.textContent = monthNamesEs[month] + ' ' + year;

        if (calPrevMonth) {
          const isCurrentOrPastMonth = year < now.getFullYear() || (year === now.getFullYear() && month <= now.getMonth());
          calPrevMonth.disabled = isCurrentOrPastMonth;
          calPrevMonth.classList.toggle('opacity-40', isCurrentOrPastMonth);
          calPrevMonth.classList.toggle('cursor-not-allowed', isCurrentOrPastMonth);
        }

        const firstDay = new Date(year, month, 1);
        const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const folder = getSelectedCalFolder();
        const schedule = folder ? folder.calSchedule : [];
        const todayKey = getTodayDateKey();

        const cells = [];
        for (let b = 0; b < startOffset; b += 1) {
          cells.push('<div class="h-16 rounded border border-light-outline-variant/25 dark:border-dark-outline-variant/25 bg-light-surface-container/25 dark:bg-dark-surface-container/25"></div>');
        }
        for (let d = 1; d <= daysInMonth; d += 1) {
          const dayKey = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
          const isPast = dayKey < todayKey;
          const isSelected = dayKey === calSelectedDate;
          const dayItems = schedule.filter(function (item) { return item.datetime.slice(0, 10) === dayKey; });
          const badge = dayItems.length > 0
            ? '<span class="mt-auto inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-light-primary/15 dark:bg-dark-primary/15 font-mono text-mono-sm text-light-primary dark:text-dark-primary">' + dayItems.length + '</span>'
            : '';

          if (isPast) {
            cells.push(
              '<div aria-disabled="true" class="h-16 p-1.5 rounded border border-light-outline-variant/25 dark:border-dark-outline-variant/25 bg-light-surface-container/20 dark:bg-dark-surface-container/20 opacity-40 cursor-not-allowed flex flex-col justify-between">' +
                '<span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-through">' + d + '</span>' +
                badge +
              '</div>'
            );
          } else {
            const borderCls = isSelected
              ? 'border-light-primary dark:border-dark-primary bg-light-primary/15 dark:bg-dark-primary/15'
              : 'border-light-outline-variant/50 dark:border-dark-outline-variant/50 bg-light-surface-container/60 dark:bg-dark-surface-container/60 hover:border-light-primary dark:hover:border-dark-primary';
            cells.push(
              '<button type="button" data-cal-day="' + dayKey + '" class="cal-day-btn h-16 p-1.5 rounded border ' + borderCls + ' flex flex-col justify-between text-left transition-colors duration-state-change">' +
                '<span class="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">' + d + '</span>' +
                badge +
              '</button>'
            );
          }
        }
        calGrid.innerHTML = cells.join('');

        calGrid.querySelectorAll('.cal-day-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            calSelectedDate = btn.dataset.calDay;
            syncDatetimeMins();
            renderCalGrid();
          });
        });
      }

      function renderCalList() {
        if (!calScheduleList || !calScheduleCount) return;
        const folder = getSelectedCalFolder();
        const schedule = folder ? folder.calSchedule : [];
        calScheduleCount.textContent = String(schedule.length);

        if (!folder || schedule.length === 0) {
          calScheduleList.innerHTML = '<p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-sm text-center">Sin horarios programados</p>';
          return;
        }
        calScheduleList.innerHTML = schedule.map(function (item) {
          const statusLabel = item.status === 'queued' ? 'En cola' : 'Programado';
          const statusCls = 'text-light-primary dark:text-dark-primary';
          return '<div class="flex items-center justify-between gap-gutter-xs p-gutter-xs rounded border border-light-outline-variant/50 dark:border-dark-outline-variant/50 bg-light-surface-container/60 dark:bg-dark-surface-container/60">' +
            '<div class="min-w-0">' +
              '<p class="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">' + escHtml(item.clipTitle) + ' · ' + escHtml(item.platform) + '</p>' +
              '<p class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + item.datetime.replace('T', ' ') + ' · <span class="' + statusCls + '">' + statusLabel + '</span></p>' +
            '</div>' +
            '<button type="button" data-cal-id="' + item.id + '" aria-label="Quitar del calendario" class="cal-remove-btn text-light-error dark:text-dark-error hover:opacity-80 shrink-0"><span class="material-symbols-outlined text-body-md" aria-hidden="true">delete</span></button>' +
          '</div>';
        }).join('');

        calScheduleList.querySelectorAll('.cal-remove-btn').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const id = btn.dataset.calId;
            btn.disabled = true;
            try {
              const res = await fetch('/api/calendar/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
              const data = await res.json().catch(function () { return {}; });
              if (!res.ok) throw new Error(data.error || 'No se pudo quitar del calendario');
              const idx = folder.calSchedule.findIndex(function (x) { return String(x.id) === String(id); });
              if (idx >= 0) folder.calSchedule.splice(idx, 1);
            } catch (e) {
              showCalError((e && e.message ? e.message : 'No se pudo quitar del calendario'));
              btn.disabled = false;
              return;
            }
            renderCalList();
            renderCalGrid();
          });
        });
      }

      function syncCalClipSelect() {
        if (!calClipSelect) return;
        const folder = getSelectedCalFolder();
        calClipSelect.innerHTML = '';
        if (!folder || folder.clips.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin clips disponibles';
          calClipSelect.appendChild(opt);
        } else {
          folder.clips.forEach(function (c, i) {
            const opt = document.createElement('option');
            opt.value = String(i);
            opt.textContent = c.title + ' (' + c.duration + ')';
            calClipSelect.appendChild(opt);
          });
        }
        syncCalFolderToggleUI(folder);
        renderCalList();
        renderCalGrid();
      }

      function syncCalSelectors() {
        if (!calFolderSelect) return;
        const maxFolders = activePlan === 'kiu_pro' ? 6 : 3;
        const visibleFolders = clipFolders.slice(0, maxFolders);
        const prev = calFolderSelect.value;
        calFolderSelect.innerHTML = '';
        if (visibleFolders.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin carpetas disponibles';
          calFolderSelect.appendChild(opt);
        } else {
          visibleFolders.forEach(function (f) {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.name + ' (' + f.clips.length + ')';
            calFolderSelect.appendChild(opt);
          });
          const exists = visibleFolders.some(function (f) { return f.id === prev; });
          calFolderSelect.value = exists ? prev : visibleFolders[0].id;
        }
        syncCalClipSelect();
      }

      if (calFolderSelect) {
        calFolderSelect.addEventListener('change', syncCalClipSelect);
      }

      if (calFolderActiveSwitch) {
        calFolderActiveSwitch.addEventListener('click', async function () {
          const folder = getSelectedCalFolder();
          if (!folder) return;
          if (activePlan !== 'kiu_pro') {
            showCalError('La auto-publicación por carpeta es solo para Kiu Pro.');
            return;
          }
          const next = !folder.calActive;
          folder.calActive = next;
          syncCalFolderToggleUI(folder);
          renderCalList();
          try {
            const res = await fetch('/api/calendar/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ sourceId: folder.id, autoActive: next }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) throw new Error(data.error || 'No se pudo guardar la auto-publicación de la carpeta');
          } catch (e) {
            folder.calActive = !next;
            syncCalFolderToggleUI(folder);
            renderCalList();
            showCalError((e && e.message ? e.message : 'No se pudo guardar la auto-publicación de la carpeta'));
          }
        });
      }

      if (calPrevMonth) {
        calPrevMonth.addEventListener('click', function () {
          const now = new Date();
          const prevMonth = new Date(calViewDate.getFullYear(), calViewDate.getMonth() - 1, 1);
          if (prevMonth.getFullYear() < now.getFullYear() || (prevMonth.getFullYear() === now.getFullYear() && prevMonth.getMonth() < now.getMonth())) {
            return;
          }
          calViewDate = prevMonth;
          renderCalGrid();
        });
      }

      if (calNextMonth) {
        calNextMonth.addEventListener('click', function () {
          calViewDate = new Date(calViewDate.getFullYear(), calViewDate.getMonth() + 1, 1);
          renderCalGrid();
        });
      }

      if (formCalSchedule) {
        formCalSchedule.addEventListener('submit', async function (e) {
          e.preventDefault();
          const folder = getSelectedCalFolder();
          if (!folder || !calTime || !calTime.value) return;
          const combinedDt = calSelectedDate + 'T' + calTime.value;
          if (combinedDt < getLocalNowMin()) {
            showCalError('Elige una fecha y hora futura para programar.');
            return;
          }
          const clipIdx = calClipSelect ? parseInt(calClipSelect.value, 10) : NaN;
          const clip = !isNaN(clipIdx) && folder.clips[clipIdx] ? folder.clips[clipIdx] : null;
          const platform = calPlatformSelect ? calPlatformSelect.value : 'YouTube Shorts';
          const btnAdd = document.getElementById('btn-cal-add');
          if (btnAdd) btnAdd.disabled = true;
          try {
            if (clip && clip.id) await ensureAutoSubtitles(clip, true);
            const res = await fetch('/api/calendar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({
                sourceId: folder.id,
                clipId: clip && clip.id ? clip.id : null,
                datetime: new Date(combinedDt).toISOString(),
                platform: platform,
              }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) throw new Error(data.error || 'No se pudo guardar en el calendario');
            const entry = data.entry || {};
            folder.calSchedule.push({
              id: entry.id,
              clipId: entry.clipId || (clip ? clip.id : null),
              clipTitle: entry.clipTitle || (clip ? clip.title : ('Clip de ' + folder.name)),
              datetime: isoToLocalDt(entry.scheduledAt || combinedDt),
              platform: entry.platform || platform,
              status: entry.status || 'scheduled',
            });
            folder.calSchedule.sort(function (a, b) { return String(a.datetime).localeCompare(String(b.datetime)); });
          } catch (err) {
            showCalError((err && err.message ? err.message : 'No se pudo guardar en el calendario'));
            return;
          } finally {
            if (btnAdd) btnAdd.disabled = false;
          }
          renderCalList();
          renderCalGrid();
        });
      }

      renderCalGrid();
      applyCalPlanGating();
      loadCalendar();

      // Revisión: cargar clip específico, reproducir, ajustar recorte, aprobar o descartar
      const revFolderSelect = document.getElementById('rev-folder-select');
      const revClipSelect = document.getElementById('rev-clip-select');
      const revStatusBadge = document.getElementById('rev-status-badge');
      const revPreviewImg = document.getElementById('rev-preview-img');
      const revPlayBtn = document.getElementById('rev-play-btn');
      const revPlayIcon = document.getElementById('rev-play-icon');
      const revDurationBadge = document.getElementById('rev-duration-badge');
      const revPreviewEmpty = document.getElementById('rev-preview-empty');
      const revTitleInput = document.getElementById('rev-title-input');
      const revTrimStart = document.getElementById('rev-trim-start');
      const revTrimEnd = document.getElementById('rev-trim-end');
      const revNotesInput = document.getElementById('rev-notes-input');
      const btnRevApprove = document.getElementById('btn-rev-approve');
      const btnRevSubtitles = document.getElementById('btn-rev-subtitles');
      const btnRevDiscard = document.getElementById('btn-rev-discard');
      let revPlaying = false;

      function revStatusLabel(st) {
        if (st === 'approved' || st === 'Aprobado') return 'Aprobado';
        if (st === 'discarded' || st === 'Descartado') return 'Descartado';
        return 'Pendiente';
      }

      function showRevMessage(message, isError) {
        const el = document.getElementById('rev-save-status');
        if (!el) return;
        el.textContent = message;
        el.hidden = false;
        el.classList.toggle('text-light-error', !!isError);
        el.classList.toggle('dark:text-dark-error', !!isError);
        el.classList.toggle('text-light-success', !isError);
        el.classList.toggle('dark:text-dark-success', !isError);
        if (el._revTimer) clearTimeout(el._revTimer);
        el._revTimer = setTimeout(function () { el.hidden = true; }, 3000);
      }

      function revPreviewVideo(create) {
        const frame = document.getElementById('rev-preview-frame');
        if (!frame) return null;
        let video = frame.querySelector('.rev-preview-video');
        if (!video && create) {
          video = document.createElement('video');
          video.className = 'rev-preview-video absolute inset-0 w-full h-full object-cover';
          video.setAttribute('playsinline', '');
          video.preload = 'metadata';
          video.addEventListener('play', function () {
            revPlaying = true;
            if (revPlayIcon) revPlayIcon.textContent = 'pause_circle';
          });
          video.addEventListener('pause', function () {
            revPlaying = false;
            if (revPlayIcon) revPlayIcon.textContent = 'play_circle';
          });
          video.addEventListener('ended', function () {
            revPlaying = false;
            if (revPlayIcon) revPlayIcon.textContent = 'play_circle';
          });
          video.addEventListener('timeupdate', function () {
            const endVal = revTrimEnd ? Number(revTrimEnd.value) : NaN;
            if (!Number.isNaN(endVal) && video.currentTime >= endVal) {
              video.pause();
            }
          });
          frame.insertBefore(video, revPreviewImg || revPreviewEmpty);
        }
        return video;
      }

      async function saveRevPatch(patch) {
        const ctx = getSelectedRevContext();
        if (!ctx.clip || !ctx.clip.id) throw new Error('Selecciona un clip para revisar');
        const res = await fetch('/api/clips/' + encodeURIComponent(ctx.clip.id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify(patch),
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || 'No se pudo guardar el clip');
        const c = data.clip || {};
        if (c.title !== undefined) ctx.clip.title = c.title;
        if (c.notes !== undefined) ctx.clip.notes = c.notes || '';
        if (c.review_status !== undefined) ctx.clip.reviewStatus = c.review_status;
        if (c.trim_start_sec !== undefined) ctx.clip.trimStart = Number(c.trim_start_sec || 0);
        if (c.trim_end_sec !== undefined) ctx.clip.trimEnd = c.trim_end_sec != null ? Number(c.trim_end_sec) : null;
        return ctx;
      }

      function getSelectedRevContext() {
        const folder = clipFolders.find(function (f) { return f.id === (revFolderSelect ? revFolderSelect.value : ''); }) || null;
        const clipIdx = revClipSelect ? parseInt(revClipSelect.value, 10) : NaN;
        const clip = folder && !isNaN(clipIdx) ? folder.clips[clipIdx] : null;
        return { folder: folder, clipIdx: clipIdx, clip: clip };
      }

      function renderRevDetail() {
        const ctx = getSelectedRevContext();
        const clip = ctx.clip;
        revPlaying = false;
        if (revPlayIcon) revPlayIcon.textContent = 'play_circle';

        if (!clip) {
          if (revPreviewImg) revPreviewImg.hidden = true;
          const emptyVideo = revPreviewVideo(false);
          if (emptyVideo) emptyVideo.hidden = true;
          if (revPlayBtn) revPlayBtn.hidden = true;
          if (revDurationBadge) revDurationBadge.hidden = true;
          if (revPreviewEmpty) revPreviewEmpty.hidden = false;
          if (revTitleInput) revTitleInput.value = '';
          if (revNotesInput) revNotesInput.value = '';
          [revTitleInput, revTrimStart, revTrimEnd, revNotesInput, btnRevApprove, btnRevSubtitles, btnRevDiscard].forEach(function (el) {
            if (el) el.disabled = true;
          });
          if (revStatusBadge) {
            revStatusBadge.textContent = 'Sin clip';
            revStatusBadge.className = 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/70 dark:bg-dark-surface-container/70 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant';
          }
          return;
        }

        [revTitleInput, revTrimStart, revTrimEnd, revNotesInput, btnRevApprove, btnRevSubtitles, btnRevDiscard].forEach(function (el) {
          if (el) el.disabled = false;
        });
        const revVideo = clip.fileUrl ? revPreviewVideo(true) : null;
        if (revVideo) {
          if (revVideo.getAttribute('data-clip-id') !== String(clip.id)) {
            revVideo.src = clip.fileUrl;
            revVideo.setAttribute('data-clip-id', String(clip.id));
          }
          revVideo.poster = clip.img || '';
          revVideo.hidden = false;
          if (revPreviewImg) revPreviewImg.hidden = true;
          if (revPlayBtn) revPlayBtn.hidden = false;
        } else {
          if (revPreviewImg) {
            revPreviewImg.src = clip.img;
            revPreviewImg.hidden = false;
          }
          if (revPlayBtn) revPlayBtn.hidden = true;
        }
        if (revDurationBadge) {
          revDurationBadge.textContent = clip.duration || '00:30';
          revDurationBadge.hidden = false;
        }
        if (revPreviewEmpty) revPreviewEmpty.hidden = true;
        if (revTitleInput) revTitleInput.value = clip.title || '';
        if (revTrimStart) revTrimStart.value = clip.trimStart !== undefined ? clip.trimStart : 0;
        const durSec = clip.durationSec != null && Number(clip.durationSec) > 0
          ? Number(clip.durationSec)
          : ((clip.duration || '00:30').split(':').reduce(function (acc, part) { return acc * 60 + (parseInt(part, 10) || 0); }, 0) || 30);
        if (revTrimEnd) revTrimEnd.value = clip.trimEnd !== undefined && clip.trimEnd !== null ? clip.trimEnd : durSec;
        if (revNotesInput) revNotesInput.value = clip.notes || '';

        if (revStatusBadge) {
          const st = revStatusLabel(clip.reviewStatus);
          revStatusBadge.textContent = st;
          revStatusBadge.className = st === 'Aprobado'
            ? 'px-gutter-sm py-gutter-xs rounded border border-light-success/60 dark:border-dark-success/60 bg-light-success/15 dark:bg-dark-success/15 font-label text-label-sm text-light-success dark:text-dark-success'
            : (st === 'Descartado'
              ? 'px-gutter-sm py-gutter-xs rounded border border-light-error/60 dark:border-dark-error/60 bg-light-error/15 dark:bg-dark-error/15 font-label text-label-sm text-light-error dark:text-dark-error'
              : 'px-gutter-sm py-gutter-xs rounded border border-light-primary/60 dark:border-dark-primary/60 bg-light-primary/15 dark:bg-dark-primary/15 font-label text-label-sm text-light-primary dark:text-dark-primary');
        }
      }

      function syncRevClipSelect(preferredIdx) {
        if (!revFolderSelect || !revClipSelect) return;
        const folder = clipFolders.find(function (f) { return f.id === revFolderSelect.value; }) || null;
        const prev = preferredIdx !== undefined ? String(preferredIdx) : revClipSelect.value;
        revClipSelect.innerHTML = '';
        if (!folder || folder.clips.length === 0) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'Sin clips disponibles';
          revClipSelect.appendChild(opt);
        } else {
          folder.clips.forEach(function (c, i) {
            const opt = document.createElement('option');
            opt.value = String(i);
            opt.textContent = c.title + ' (' + c.duration + ')';
            revClipSelect.appendChild(opt);
          });
          revClipSelect.value = (prev !== '' && folder.clips[Number(prev)]) ? prev : '0';
        }
        renderRevDetail();
      }

      if (revFolderSelect) {
        revFolderSelect.addEventListener('change', function () { syncRevClipSelect(); });
      }
      if (revClipSelect) {
        revClipSelect.addEventListener('change', renderRevDetail);
      }
      if (revPlayBtn && revPlayIcon) {
        revPlayBtn.addEventListener('click', function () {
          const video = revPreviewVideo(false);
          if (video && !video.hidden) {
            if (video.paused) {
              const played = video.play();
              if (played && played.catch) played.catch(function () {});
            } else {
              video.pause();
            }
            return;
          }
          revPlaying = !revPlaying;
          revPlayIcon.textContent = revPlaying ? 'pause_circle' : 'play_circle';
        });
      }
      if (btnRevSubtitles) {
        btnRevSubtitles.addEventListener('click', function () {
          const ctx = getSelectedRevContext();
          if (!ctx.clip || !ctx.folder) return;
          window.__kiuPendingClip = { folderId: ctx.folder.id, clipId: ctx.clip.id || null, clipIndex: ctx.clipIdx };
          openClipInPublicaciones(ctx.folder.id, ctx.clipIdx);
          const subSection = document.getElementById('pub-subtitle-editor-section');
          if (subSection) subSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      if (revTitleInput) {
        revTitleInput.addEventListener('change', async function () {
          const ctx = getSelectedRevContext();
          if (!ctx.clip) return;
          const nextTitle = revTitleInput.value.trim();
          if (!nextTitle || nextTitle === ctx.clip.title) { renderRevDetail(); return; }
          try {
            await saveRevPatch({ title: nextTitle });
            showRevMessage('Título guardado', false);
            syncClipsFolderSelect(ctx.folder.id);
            renderClipsView();
            syncRevClipSelect(ctx.clipIdx);
          } catch (e) {
            showRevMessage((e && e.message ? e.message : 'No se pudo guardar el título'), true);
            renderRevDetail();
          }
        });
      }
      if (revNotesInput) {
        revNotesInput.addEventListener('change', async function () {
          const ctx = getSelectedRevContext();
          if (!ctx.clip) return;
          if (revNotesInput.value.trim() === String(ctx.clip.notes || '').trim()) return;
          try {
            await saveRevPatch({ notes: revNotesInput.value });
            showRevMessage('Notas guardadas', false);
          } catch (e) {
            showRevMessage((e && e.message ? e.message : 'No se pudieron guardar las notas'), true);
            renderRevDetail();
          }
        });
      }
      function handleRevTrimChange() {
        return (async function () {
          const ctx = getSelectedRevContext();
          if (!ctx.clip) return;
          const start = revTrimStart ? Number(revTrimStart.value) : 0;
          const end = revTrimEnd ? Number(revTrimEnd.value) : NaN;
          const dur = ctx.clip.durationSec != null ? Number(ctx.clip.durationSec) : null;
          if (!Number.isFinite(start) || start < 0 || !Number.isFinite(end) || end <= start || (dur !== null && dur > 0 && end > dur)) {
            showRevMessage('Revisa el recorte: el fin debe ser mayor que el inicio y no superar la duración.', true);
            renderRevDetail();
            return;
          }
          const video = revPreviewVideo(false);
          if (video && !video.hidden) {
            try { video.currentTime = start; } catch (e) {}
          }
          try {
            await saveRevPatch({ trimStartSec: start, trimEndSec: end });
            showRevMessage('Recorte guardado', false);
          } catch (e) {
            showRevMessage((e && e.message ? e.message : 'No se pudo guardar el recorte'), true);
            renderRevDetail();
          }
        })();
      }
      if (revTrimStart) revTrimStart.addEventListener('change', handleRevTrimChange);
      if (revTrimEnd) revTrimEnd.addEventListener('change', handleRevTrimChange);
      if (btnRevApprove) {
        btnRevApprove.addEventListener('click', async function () {
          const ctx = getSelectedRevContext();
          if (!ctx.folder || !ctx.clip) return;
          const start = revTrimStart ? Number(revTrimStart.value) : 0;
          const end = revTrimEnd ? Number(revTrimEnd.value) : NaN;
          const dur = ctx.clip.durationSec != null ? Number(ctx.clip.durationSec) : null;
          if (!Number.isFinite(start) || start < 0 || !Number.isFinite(end) || end <= start || (dur !== null && dur > 0 && end > dur)) {
            showRevMessage('Revisa el recorte antes de aprobar: el fin debe ser mayor que el inicio y no superar la duración.', true);
            return;
          }
          btnRevApprove.disabled = true;
          try {
            await saveRevPatch({
              title: (revTitleInput && revTitleInput.value.trim()) || ctx.clip.title,
              notes: revNotesInput ? revNotesInput.value : (ctx.clip.notes || ''),
              trimStartSec: start,
              trimEndSec: end,
              reviewStatus: 'approved',
            });
          } catch (e) {
            showRevMessage((e && e.message ? e.message : 'No se pudo aprobar el clip'), true);
            btnRevApprove.disabled = false;
            renderRevDetail();
            return;
          }
          btnRevApprove.disabled = false;
          syncClipsFolderSelect(ctx.folder.id);
          renderClipsView();
          if (pubFolderSelect) pubFolderSelect.value = ctx.folder.id;
          if (typeof syncPubClipSelect === 'function') syncPubClipSelect();
          if (pubClipSelect) pubClipSelect.value = String(ctx.clipIdx);
          if (typeof syncPubClipPreview === 'function') syncPubClipPreview();
          const pubTitleInput = document.getElementById('pub-title');
          if (pubTitleInput) pubTitleInput.value = ctx.clip.title;
          switchView('publicaciones');
        });
      }
      if (btnRevDiscard) {
        btnRevDiscard.addEventListener('click', async function () {
          const ctx = getSelectedRevContext();
          if (!ctx.folder || !ctx.clip || isNaN(ctx.clipIdx)) return;
          btnRevDiscard.disabled = true;
          try {
            await saveRevPatch({ reviewStatus: 'discarded' });
          } catch (e) {
            showRevMessage((e && e.message ? e.message : 'No se pudo descartar el clip'), true);
            btnRevDiscard.disabled = false;
            return;
          }
          const folderNow = ctx.folder;
          const idxNow = folderNow.clips.findIndex(function (c) { return c.id === ctx.clip.id; });
          if (idxNow >= 0) folderNow.clips.splice(idxNow, 1);
          syncClipsFolderSelect(folderNow.id);
          renderClipsView();showRevMessage('Clip descartado', false);
        });
      }

      function fmtClipDuration(sec) {
        const s = Math.max(0, Math.round(Number(sec) || 0));
        return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }

      async function loadDeliveredClipsPreview(sessionId) {
        if (!revisarClipsGrid) return;
        try {
          let sid = sessionId || null;
          if (!sid) {
            const sRes = await fetch('/api/capture-sessions?status=delivered&limit=1');
            const sData = await sRes.json().catch(function () { return {}; });
            sid = sData.sessions && sData.sessions[0] ? sData.sessions[0].id : null;
          }
          if (!sid) { resetRevisarClips(); return; }

          const res = await fetch('/api/clips?sessionId=' + encodeURIComponent(sid) + '&limit=50');
          const data = await res.json().catch(function () { return {}; });
          const clips = (data.clips || []).filter(function (c) { return c.status !== 'failed' && c.review_status !== 'discarded'; });
          incrementalClipCounts[sid] = clips.length;
          if (activeSessionId === sid && incrementalPhases[sid] !== 'clip-delivered') {
            applySessionStatus(incrementalPhases[sid] === 'editing' ? 'editing' : 'capturing');
          }

          clips.forEach(function (c) {
            const srcName = (c.source && c.source.name) || 'Fuente';
            const folder = ensureClipFolder(c.source_id, srcName);
            if (!folder) return;
            const exists = folder.clips.some(function (x) { return x.id === c.id; });
            if (!exists) {
              folder.clips.push({
                id: c.id,
                title: c.title || 'Clip',
                img: c.thumbnail_url || '',
                fileUrl: c.file_url,
                duration: fmtClipDuration(c.duration_sec),
                durationSec: c.duration_sec,
                trimStart: Number(c.trim_start_sec || 0),
                trimEnd: c.trim_end_sec != null ? Number(c.trim_end_sec) : null,
                playbackSpeed: Number(c.playback_speed || 1),
                notes: c.notes || '',
                reviewStatus: c.review_status || 'pending',
              cues: Array.isArray(c.subtitle_cues) ? c.subtitle_cues : [],
                playing: false,
              });
            }
          });

          const folder = clipFolders.find(function (f) {
            return f.clips.some(function (x) { return clips.some(function (c) { return c.id === x.id; }); });
          }) || null;
          const deliveredHere = folder ? folder.clips.filter(function (x) { return clips.some(function (c) { return c.id === x.id; }); }) : [];

          if (!folder || deliveredHere.length === 0) {
            resetRevisarClips();
            if (revisarClipsEmpty) revisarClipsEmpty.textContent = activeSessionId === sid
              ? 'La producción sigue activa. Los clips aparecerán aquí conforme se generen.'
              : 'Entrega completada. El motor todavía no ha registrado clips para esta sesión.';
            return;
          }

          clipsDelivered = true;
          if (revisarClipsEmpty) revisarClipsEmpty.hidden = true;
          revisarClipsGrid.hidden = false;
          updateRevisarGridCols(deliveredHere.length);
          revisarClipsGrid.innerHTML = deliveredHere.map(function (clip) {
            const idx = folder.clips.indexOf(clip);
            const thumb = clip.img
              ? '<img src="' + escHtml(clip.img) + '" alt="Clip ' + (idx + 1) + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter">'
              : '<video src="' + escHtml(clip.fileUrl || '') + '" preload="metadata" muted playsinline class="w-full h-full object-cover"></video>';
            return '<button type="button" data-rev-folder="' + escHtml(folder.id) + '" data-rev-idx="' + idx + '" aria-label="Clip ' + (idx + 1) + '" class="rev-thumb-btn group relative aspect-[9/16] rounded overflow-hidden border border-light-primary/60 dark:border-dark-primary/60 bg-light-surface-container dark:bg-dark-surface-container">' +
              thumb +
              '<span class="absolute inset-0 bg-dark-surface-container-lowest/35 flex items-center justify-center"><span class="material-symbols-outlined text-headline-md text-light-on-primary" aria-hidden="true">play_circle</span></span>' +
              '<span class="absolute bottom-1 left-1 right-1 truncate text-left text-[11px] text-white">' + escHtml(clip.title) + '</span>' +
              '</button>';
          }).join('');
          if (prodStatusText && !activeSessionId) prodStatusText.textContent = 'Clips entregados';
          syncClipsFolderSelect(folder.id);
          renderClipsView();
        } catch (e) {
          resetRevisarClips();
        }
      }

      if (clipCountInput) {
        const onClipCountChange = function () {
          if (!capturing && !clipsDelivered) {
            resetRevisarClips();
          }
        };
        clipCountInput.addEventListener('input', onClipCountChange);
        clipCountInput.addEventListener('change', onClipCountChange);
      }

      function clearPipelineTimers() {
        pipelineTimers.forEach(function (t) { clearTimeout(t); });
        pipelineTimers = [];
      }

      let sessionPollTimer = null;
      const incrementalLastBySession = {};
      const incrementalInFlightBySession = {};
      const incrementalClipCounts = {};
      const incrementalErrors = {};
      const incrementalPhases = {};

      async function requestIncrementalClip(sessionId) {
        if (incrementalInFlightBySession[sessionId]) return;
        incrementalInFlightBySession[sessionId] = true;
        incrementalLastBySession[sessionId] = Date.now();
        incrementalErrors[sessionId] = '';
        incrementalPhases[sessionId] = 'capturing';
        if (activeSessionId === sessionId) applySessionStatus('capturing');
        try {
          const res = await fetch('/api/capture-sessions/' + sessionId + '/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ incremental: true }),
          });
          const data = await res.json().catch(function () { return {}; });
          if (data.mode === 'completed') {
            incrementalErrors[sessionId] = '';
            incrementalClipCounts[sessionId] = Number(data.totalClips || data.clips || 0);
            incrementalPhases[sessionId] = 'delivered';
            finishLiveSlotForSession(sessionId).forEach(refreshSlotMedia);
            activeSessionsList = activeSessionsList.filter(function (x) { return x.id !== sessionId; });
            loadAllClips();
            loadDeliveredClipsPreview(sessionId);
            if (activeSessionId === sessionId) applySessionStatus('delivered');
          } else if (data.mode === 'generated') {
            incrementalErrors[sessionId] = '';
            incrementalClipCounts[sessionId] = Number(data.totalClips || data.clips || 0);
            incrementalPhases[sessionId] = 'clip-delivered';
            if (activeSessionId === sessionId) applySessionStatus('clip-delivered');
            loadAllClips();
            loadDeliveredClipsPreview(sessionId);
          } else if (data.mode === 'failed') {
            incrementalErrors[sessionId] = data.error || 'No se pudo generar el clip';
            incrementalPhases[sessionId] = 'capturing';
            if (activeSessionId === sessionId) applySessionStatus('capturing');
          } else if (data.mode === 'queued') {
            incrementalErrors[sessionId] = 'La web publicada no tiene las herramientas de vídeo para generar clips';
            incrementalPhases[sessionId] = 'capturing';
            if (activeSessionId === sessionId) applySessionStatus('capturing');
          } else if (data.mode === 'waiting' && activeSessionId === sessionId) {
            incrementalPhases[sessionId] = 'capturing';
            applySessionStatus('capturing');
          }
        } catch (e) {
          incrementalErrors[sessionId] = e && e.message ? e.message : 'No se pudo conectar con el generador de clips';
          incrementalPhases[sessionId] = 'capturing';
          if (activeSessionId === sessionId) applySessionStatus('capturing');
        }
        incrementalInFlightBySession[sessionId] = false;
      }

      function stopSessionPolling() {
        if (sessionPollTimer) { clearInterval(sessionPollTimer); sessionPollTimer = null; }
      }

      function resetProductionPipeline() {
        stopSessionPolling();
        stopPipelineAnimation();
        activeSessionId = null;
        capturing = false;
        setLineActive(line01, false);
        setLineActive(line12, false);
        setLineActive(line23, false);
        setLineActive(line34, false);
        setStepActive(step1, false);
        setStepActive(step2, false);
        setStepActive(step3, false);
        [step1, step2, step3].forEach(function (el) { if (el) el.classList.remove('animate-pulse'); });
        if (spin1) spin1.hidden = true;
        if (spin2) spin2.hidden = true;
        if (spin3) spin3.hidden = true;
        if (prodStatusText) prodStatusText.textContent = fuentesCount > 0 ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
        resetRevisarClips();
      }

      function applySessionStatus(status) {
        capturing = status === 'capturing' || status === 'editing' || status === 'clip-delivered';
        if (spin1) spin1.hidden = true;
        if (spin2) spin2.hidden = true;
        if (spin3) spin3.hidden = true;
        [step1, step2, step3].forEach(function (el) { if (el) el.classList.remove('animate-pulse'); });
        if (status === 'capturing') {
          setLineProgress(line12, 0);
          setLineProgress(line23, 0);
          setLineProgress(line34, 0);
          setStepActive(step1, true);
          setStepActive(step2, false);
          setStepActive(step3, false);
          if (spin1) spin1.hidden = false;
          if (step1) step1.classList.add('animate-pulse');
          if (prodStatusText) {
            const total = incrementalClipCounts[activeSessionId] || 0;
            const current = Math.min(total + 1, activeSessionTarget || total + 1);
            prodStatusText.textContent = 'Captura · clip ' + current + (activeSessionTarget ? '/' + activeSessionTarget : '');
          }
          startPipelineAnimation('capturing');
        } else if (status === 'editing') {
          setLineProgress(line01, 100);
          setLineProgress(line23, 0);
          setLineProgress(line34, 0);
          setStepActive(step1, true);
          setStepActive(step2, true);
          setStepActive(step3, false);
          if (spin2) spin2.hidden = false;
          if (step2) step2.classList.add('animate-pulse');
          if (prodStatusText) {
            const total = incrementalClipCounts[activeSessionId] || 0;
            const current = Math.min(total + 1, activeSessionTarget || total + 1);
            prodStatusText.textContent = 'Edición · clip ' + current + (activeSessionTarget ? '/' + activeSessionTarget : '');
          }
          startPipelineAnimation('editing');
          if (step1) step1.style.background = 'color-mix(in srgb, currentColor 55%, transparent)';
        } else if (status === 'clip-delivered') {
          stopPipelineAnimation();
          setLineProgress(line01, 100);
          setLineProgress(line12, 100);
          setLineProgress(line23, 100);
          setLineProgress(line34, 0);
          setStepActive(step1, true);
          setStepActive(step2, true);
          setStepActive(step3, true);
          if (prodStatusText) {
            const total = incrementalClipCounts[activeSessionId] || 0;
            prodStatusText.textContent = 'Entrega · clip ' + total + (activeSessionTarget ? '/' + activeSessionTarget : '');
          }
        } else if (status === 'delivered') {
          stopPipelineAnimation();
          setLineProgress(line01, 100);
          setLineProgress(line12, 100);
          setLineProgress(line23, 100);
          setLineProgress(line34, 100);
          setStepActive(step1, true);
          setStepActive(step2, true);
          setStepActive(step3, true);
          [step1, step2, step3].forEach(function (el) {
            if (el) el.style.background = 'color-mix(in srgb, currentColor 55%, transparent)';
          });
          if (prodStatusText) {
            const total = incrementalClipCounts[activeSessionId] || activeSessionTarget || 0;
            prodStatusText.textContent = 'Entrega completada' + (activeSessionTarget ? ' · ' + total + '/' + activeSessionTarget + ' clips' : '');
          }
          stopSessionPolling();
          const deliveredSessionId = activeSessionId;
          activeSessionId = null;
          capturing = false;
          loadDeliveredClipsPreview(deliveredSessionId);
        } else if (status === 'failed' || status === 'canceled') {
          stopPipelineAnimation();
          setLineProgress(line01, 0);
          setLineProgress(line12, 0);
          setLineProgress(line23, 0);
          setLineProgress(line34, 0);
          setStepActive(step1, false);
          setStepActive(step2, false);
          setStepActive(step3, false);
          stopSessionPolling();
          activeSessionId = null;
          capturing = false;
          if (prodStatusText) prodStatusText.textContent = status === 'failed' ? 'La captura falló' : (fuentesCount > 0 ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas');
        } else {
          stopPipelineAnimation();
          setLineProgress(line01, 0);
          setLineProgress(line12, 0);
          setLineProgress(line23, 0);
          setLineProgress(line34, 0);
          setStepActive(step1, false);
          setStepActive(step2, false);
          setStepActive(step3, false);
        }
        if (capturing && prodStatusText && incrementalErrors[activeSessionId]) {
          prodStatusText.textContent = 'No se pudo generar el clip: ' + incrementalErrors[activeSessionId];
        }
      }

      async function pollActiveSession() {
        try {
          const res = await fetch('/api/capture-sessions?active=1&limit=50');
          const data = await res.json().catch(function () { return {}; });
          const sessions = data.sessions || [];
          activeSessionsList = sessions;
          const changedSlots = syncLiveSlotsWithSessions(sessions);
          const s = sessions[0] || null;
          if (!s) {
            stopSessionPolling();
            if (activeSessionId) {
              const prevId = activeSessionId;
              try {
                const dRes = await fetch('/api/capture-sessions?status=delivered&limit=1');
                const dData = await dRes.json().catch(function () { return {}; });
                const ds = dData.sessions && dData.sessions[0];
                if (ds && ds.id === prevId) applySessionStatus('delivered');
                else {
                  resetProductionPipeline();
                  if (prodStatusText) prodStatusText.textContent = fuentesCount > 0 ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
                  resetRevisarClips();
                }
              } catch (e) {
                resetProductionPipeline();
              }
            }
            if (changedSlots.length) changedSlots.forEach(refreshSlotMedia);
            return;
          }
          const isNewActiveSession = activeSessionId !== s.id;
          activeSessionId = s.id;
          activeSessionTarget = Number(s.clip_count_target || 0);
          if (s.status === 'editing') {
            incrementalPhases[s.id] = 'editing';
            applySessionStatus('editing');
          } else if (s.status === 'capturing') {
            if (incrementalPhases[s.id] !== 'clip-delivered') {
              incrementalPhases[s.id] = 'capturing';
              applySessionStatus('capturing');
            }
          } else {
            applySessionStatus(s.status);
          }
          if (isNewActiveSession) loadDeliveredClipsPreview(s.id);
          if (changedSlots.length) changedSlots.forEach(refreshSlotMedia);
          sessions.forEach(function (sess) {
            if (sess.status !== 'capturing') return;
            if (Date.now() - (incrementalLastBySession[sess.id] || 0) > 60000) {
              requestIncrementalClip(sess.id);
            }
          });
        } catch (e) {}
      }

      function startSessionPolling() {
        stopSessionPolling();
        pollActiveSession();
        sessionPollTimer = setInterval(pollActiveSession, 3000);
      }

      async function loadActiveSession() {
        try {
          const res = await fetch('/api/capture-sessions?active=1&limit=50');
          const data = await res.json().catch(function () { return {}; });
          const sessions = data.sessions || [];
          activeSessionsList = sessions;
          syncLiveSlotsWithSessions(sessions);
          const s = sessions[0] || null;
          if (s) {
            activeSessionId = s.id;
            activeSessionTarget = Number(s.clip_count_target || 0);
            applySessionStatus(s.status);
            loadDeliveredClipsPreview(s.id);
            startSessionPolling();
          } else {
            resetProductionPipeline();
            if (prodStatusText) prodStatusText.textContent = fuentesCount > 0 ? fuentesCount + (fuentesCount === 1 ? ' fuente conectada' : ' fuentes conectadas') : 'Sin producciones activas';
          }
          renderLivePlayer();
        } catch (e) {}
      }

      function startProductionPipeline() {
        startSessionPolling();
      }

      // Mi marca: Subir PNG, Galería, Subtítulos, Guardar y Captura sincronizada
      const pngUpload = document.getElementById('brand-png-upload');
      const previewLogo = document.getElementById('brand-preview-logo');
      const previewLogo2 = document.getElementById('brand-preview-logo-2');
      const btnRemoveBrandLogo = document.getElementById('btn-remove-brand-logo');
      const brandLogoScaleSlider = document.getElementById('brand-logo-slider-scale');
      const brandLogoScaleValue = document.getElementById('brand-logo-scale-value');
      const brandSlots = document.querySelectorAll('.brand-slot');
      let brandLogos = [];
      let activeLogoId = null;
      const logoIdsByOverlay = [null, null];
      let activeLogoSlot = 0; // 0 = logo principal, 1 = logo secundario
      let selectedFontClass = 'font-sans-heavy font-bold';

      // Logo drag/resize state per slot
      const logoDragStates = {
        0: { x: 50, y: 18, scale: 1.0 },
        1: { x: 80, y: 80, scale: 0.7 },
        2: { x: 50, y: 50, scale: 1.0 },
        3: { x: 50, y: 50, scale: 1.0 }
      };
      let isDraggingLogo = false;
      let isResizingLogo = false;
      let dragStart = { x: 0, y: 0 };
      let logoStartPos = { x: 50, y: 18 };
      let resizeStartScale = 1.0;
      let resizeDirection = ''; // 'tl', 'tr', 'bl', 'br', 't', 'b', 'l', 'r'

      function getCurrentDragState() {
        return logoDragStates[activeLogoSlot] || logoDragStates[0];
      }

      function updateLogoTransform() {
        const state = getCurrentDragState();
        const targetLogo = activeLogoSlot === 0 ? previewLogo : previewLogo2;
        if (!targetLogo) return;
        targetLogo.style.left = state.x + '%';
        targetLogo.style.top = state.y + '%';
        targetLogo.style.transform = 'translate(-50%, -50%) scale(' + state.scale + ')';
        updateResizeHandles(targetLogo);
      }

      // Resize handles (8 corners/edges)
      function createResizeHandles(logoEl) {
        // Remove existing handles
        document.querySelectorAll('.logo-resize-handle').forEach(function (h) { h.remove(); });
        if (!logoEl || logoEl.hidden) return;
        
        const directions = ['tl', 'tr', 'bl', 'br', 't', 'b', 'l', 'r'];
        const handleSize = 12;
        directions.forEach(function (dir) {
          const handle = document.createElement('div');
          handle.className = 'logo-resize-handle';
          handle.dataset.dir = dir;
          handle.style.cssText = 'position:absolute;width:' + handleSize + 'px;height:' + handleSize + 'px;background:#5300B7;border:2px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.3);z-index:100;pointer-events:auto;';
          
          // Position handles
          switch (dir) {
            case 'tl': handle.style.left = '0'; handle.style.top = '0'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'nwse-resize'; break;
            case 'tr': handle.style.right = '0'; handle.style.top = '0'; handle.style.transform = 'translate(50%,-50%)'; handle.style.cursor = 'nesw-resize'; break;
            case 'bl': handle.style.left = '0'; handle.style.bottom = '0'; handle.style.transform = 'translate(-50%,50%)'; handle.style.cursor = 'nesw-resize'; break;
            case 'br': handle.style.right = '0'; handle.style.bottom = '0'; handle.style.transform = 'translate(50%,50%)'; handle.style.cursor = 'nwse-resize'; break;
            case 't': handle.style.left = '50%'; handle.style.top = '0'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'ns-resize'; break;
            case 'b': handle.style.left = '50%'; handle.style.bottom = '0'; handle.style.transform = 'translate(-50%,50%)'; handle.style.cursor = 'ns-resize'; break;
            case 'l': handle.style.left = '0'; handle.style.top = '50%'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'ew-resize'; break;
            case 'r': handle.style.right = '0'; handle.style.top = '50%'; handle.style.transform = 'translate(50%,-50%)'; handle.style.cursor = 'ew-resize'; break;
          }
          
          handle.addEventListener('mousedown', function (e) {
            e.preventDefault();
            e.stopPropagation();
            startResize(e.clientX, e.clientY, dir, logoEl);
          });
          handle.addEventListener('touchstart', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const touch = e.touches[0];
            startResize(touch.clientX, touch.clientY, dir, logoEl);
          }, { passive: false });
          
          document.body.appendChild(handle);
          positionHandle(handle, logoEl, dir);
        });
      }

      function positionHandle(handle, logoEl, dir) {
        const rect = logoEl.getBoundingClientRect();
        const handleSize = 12;
        switch (dir) {
          case 'tl': handle.style.left = (rect.left - handleSize/2) + 'px'; handle.style.top = (rect.top - handleSize/2) + 'px'; break;
          case 'tr': handle.style.left = (rect.right - handleSize/2) + 'px'; handle.style.top = (rect.top - handleSize/2) + 'px'; break;
          case 'bl': handle.style.left = (rect.left - handleSize/2) + 'px'; handle.style.top = (rect.bottom - handleSize/2) + 'px'; break;
          case 'br': handle.style.left = (rect.right - handleSize/2) + 'px'; handle.style.top = (rect.bottom - handleSize/2) + 'px'; break;
          case 't': handle.style.left = (rect.left + rect.width/2 - handleSize/2) + 'px'; handle.style.top = (rect.top - handleSize/2) + 'px'; break;
          case 'b': handle.style.left = (rect.left + rect.width/2 - handleSize/2) + 'px'; handle.style.top = (rect.bottom - handleSize/2) + 'px'; break;
          case 'l': handle.style.left = (rect.left - handleSize/2) + 'px'; handle.style.top = (rect.top + rect.height/2 - handleSize/2) + 'px'; break;
          case 'r': handle.style.left = (rect.right - handleSize/2) + 'px'; handle.style.top = (rect.top + rect.height/2 - handleSize/2) + 'px'; break;
        }
      }

      function updateResizeHandles(logoEl) {
        document.querySelectorAll('.logo-resize-handle').forEach(function (h) {
          positionHandle(h, logoEl, h.dataset.dir);
        });
      }

      function startResize(clientX, clientY, dir, logoEl) {
        isResizingLogo = true;
        resizeDirection = dir;
        dragStart.x = clientX;
        dragStart.y = clientY;
        resizeStartScale = getCurrentDragState().scale;
        logoEl.style.transition = 'none';
        document.body.style.userSelect = 'none';
      }

      function doResize(clientX, clientY, logoEl) {
        if (!isResizingLogo) return;
        const state = getCurrentDragState();
        const frame = document.getElementById('brand-preview-frame');
        if (!frame) return;
        const frameRect = frame.getBoundingClientRect();
        const logoRect = logoEl.getBoundingClientRect();
        
        const deltaX = (clientX - dragStart.x) / frameRect.width * 100;
        const deltaY = (clientY - dragStart.y) / frameRect.height * 100;
        
        // Calculate new scale based on direction
        let newScale = resizeStartScale;
        if (resizeDirection.includes('l')) newScale = Math.max(0.1, resizeStartScale - deltaX / 50);
        if (resizeDirection.includes('r')) newScale = Math.max(0.1, resizeStartScale + deltaX / 50);
        if (resizeDirection.includes('t')) newScale = Math.max(0.1, resizeStartScale - deltaY / 50);
        if (resizeDirection.includes('b')) newScale = Math.max(0.1, resizeStartScale + deltaY / 50);
        
        // Clamp scale
        newScale = Math.max(0.1, Math.min(5, newScale));
        state.scale = newScale;
        
        // For corner/edge resize, also adjust position to keep opposite corner fixed
        if (resizeDirection.includes('l')) {
          state.x = Math.max(0, Math.min(100, state.x - deltaX * 0.5));
        }
        if (resizeDirection.includes('t')) {
          state.y = Math.max(0, Math.min(100, state.y - deltaY * 0.5));
        }
        
        updateLogoTransform();
      }

      function endResize(logoEl) {
        if (isResizingLogo) {
          isResizingLogo = false;
          resizeDirection = '';
          logoEl.style.transition = '';
          document.body.style.userSelect = '';
          document.querySelectorAll('.logo-resize-handle').forEach(function (h) { h.remove(); });
          saveBrandSettings(document.getElementById('brand-save-status'));
        }
      }

      function makeLogoDraggable(logoEl) {
        if (!logoEl) return;
        logoEl.style.cursor = 'grab';
        logoEl.style.userSelect = 'none';
        
        const onDragStart = function (clientX, clientY) {
          isDraggingLogo = true;
          dragStart.x = clientX;
          dragStart.y = clientY;
          const state = getCurrentDragState();
          logoStartPos.x = state.x;
          logoStartPos.y = state.y;
          logoEl.style.cursor = 'grabbing';
          logoEl.style.transition = 'none';
        };

        const onDragMove = function (clientX, clientY) {
          if (isResizingLogo) {
            doResize(clientX, clientY, logoEl);
            return;
          }
          if (!isDraggingLogo) return;
          const frame = document.getElementById('brand-preview-frame');
          if (!frame) return;
          const rect = frame.getBoundingClientRect();
          const deltaX = ((clientX - dragStart.x) / rect.width) * 100;
          const deltaY = ((clientY - dragStart.y) / rect.height) * 100;
          const state = getCurrentDragState();
          state.x = Math.max(0, Math.min(100, logoStartPos.x + deltaX));
          state.y = Math.max(0, Math.min(100, logoStartPos.y + deltaY));
          updateLogoTransform();
        };

        const onDragEnd = function () {
          if (isDraggingLogo) {
            isDraggingLogo = false;
            logoEl.style.cursor = 'grab';
            logoEl.style.transition = '';
            saveBrandSettings(document.getElementById('brand-save-status'));
          }
          endResize(logoEl);
        };

        // Mouse events
        logoEl.onmousedown = function (e) {
          if (e.target.classList.contains('logo-resize-handle')) return;
          e.preventDefault();
          onDragStart(e.clientX, e.clientY);
        };

        document.addEventListener('mousemove', function (e) {
          onDragMove(e.clientX, e.clientY);
        });

        document.addEventListener('mouseup', function () {
          onDragEnd();
        });

        // Touch events
        logoEl.ontouchstart = function (e) {
          if (e.target.classList.contains('logo-resize-handle')) return;
          e.preventDefault();
          const touch = e.touches[0];
          onDragStart(touch.clientX, touch.clientY);
        };

        document.addEventListener('touchmove', function (e) {
          const touch = e.touches[0];
          onDragMove(touch.clientX, touch.clientY);
        }, { passive: false });

        document.addEventListener('touchend', function () {
          onDragEnd();
        });
      }

      // Quitar marca/logo activo
      if (btnRemoveBrandLogo) {
        btnRemoveBrandLogo.addEventListener('click', async function () {
          const statusEl = document.getElementById('brand-save-status');
          setActiveLogo(null);
          await saveBrandSettings(statusEl);
          showBrandMessage(statusEl, 'Marca quitada', false);
        });
      }

      // Control de escala de marca/logo
      if (brandLogoScaleSlider && brandLogoScaleValue) {
        function syncBrandLogoScaleUI() {
          const state = getCurrentDragState();
          const val = String(Math.round(state.scale * 100));
          if (brandLogoScaleSlider.value !== val) brandLogoScaleSlider.value = val;
          brandLogoScaleValue.textContent = val + '%';
        }
        brandLogoScaleSlider.addEventListener('input', function () {
          const state = getCurrentDragState();
          state.scale = clampFrame(Number(brandLogoScaleSlider.value) / 100, 0.1, 5);
          updateLogoTransform();
          syncBrandLogoScaleUI();
        });
        brandLogoScaleSlider.addEventListener('change', function () {
          saveBrandSettings(document.getElementById('brand-save-status'));
        });
      }

      function showBrandMessage(statusEl, message, isError) {
        if (!statusEl) return;
        statusEl.textContent = message;
        statusEl.hidden = false;
        statusEl.classList.toggle('text-light-error', !!isError);
        statusEl.classList.toggle('dark:text-dark-error', !!isError);
        statusEl.classList.toggle('text-light-success', !isError);
        statusEl.classList.toggle('dark:text-dark-success', !isError);
        if (statusEl._brandTimer) clearTimeout(statusEl._brandTimer);
        statusEl._brandTimer = setTimeout(function () { statusEl.hidden = true; }, 2600);
      }

      function renderBrandGallery() {
        brandSlots.forEach(function (slot) {
          const slotIdx = Number(slot.dataset.slot || 0);
          const logo = brandLogos.find(function (l) { return Number(l.slot) === slotIdx; });
          const isActive = !!logo && logo.id === activeLogoId;
          slot.classList.toggle('border-light-primary', isActive);
          slot.classList.toggle('dark:border-dark-primary', isActive);
          if (logo) {
            slot.dataset.logoId = logo.id;
            slot.dataset.imgSrc = logo.signedUrl || '';
            slot.title = 'Logo en uso: clic para verlo';
            slot.innerHTML = '<img src="' + logo.signedUrl + '" alt="Marca" class="w-full h-full object-contain p-1">' +
              '<button type="button" class="delete-brand-logo absolute top-1 right-1 w-5 h-5 rounded-full bg-light-error/90 dark:bg-dark-error/90 text-light-on-error dark:text-dark-on-error flex items-center justify-center" aria-label="Borrar marca"><span class="material-symbols-outlined text-body-xs">close</span></button>';
          } else {
            delete slot.dataset.logoId;
            delete slot.dataset.imgSrc;
            slot.title = '';
            slot.innerHTML = '<span class="material-symbols-outlined text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">image</span>';
          }
        });
        brandSlots.forEach(function (slot) {
          slot.querySelectorAll('.delete-brand-logo').forEach(function (btn) {
            btn.addEventListener('click', async function (ev) {
              ev.stopPropagation();
              const logoId = slot.dataset.logoId;
              if (!logoId) return;
              const statusEl = document.getElementById('brand-save-status');
              try {
                const res = await fetch('/api/brand/logos/' + encodeURIComponent(logoId), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
                const data = await res.json().catch(function () { return {}; });
                if (!res.ok) throw new Error(data.error || 'No se pudo borrar el logo');
                brandLogos = brandLogos.filter(function (l) { return l.id !== logoId; });
                removeLogoFromOverlays(logoId);
                showBrandMessage(statusEl, 'Logo borrado', false);
              } catch (e) {
                showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo borrar el logo'), true);
              }
            });
          });
        });
      }

      function setActiveLogo(logoId) {
        activeLogoId = logoId || null;
        logoIdsByOverlay[activeLogoSlot] = activeLogoId;
        const logo = brandLogos.find(function (l) { return l.id === activeLogoId; });
        const targetLogo = activeLogoSlot === 0 ? previewLogo : previewLogo2;
        const otherLogo = activeLogoSlot === 0 ? previewLogo2 : previewLogo;
        if (logo && targetLogo) {
          targetLogo.src = logo.signedUrl || '';
          targetLogo.style.width = '35%';
          targetLogo.hidden = false;
          // Hacer el logo arrastrable
          makeLogoDraggable(targetLogo);
        } else if (targetLogo) {
          targetLogo.hidden = true;
          targetLogo.removeAttribute('src');
          targetLogo.style.cursor = '';
          targetLogo.onmousedown = null;
          targetLogo.ontouchstart = null;
        }
        // El otro logo se mantiene visible si tiene imagen
        updateLogoTransform();
        renderBrandGallery();
        if (typeof syncBrandLogoScaleUI === 'function') syncBrandLogoScaleUI();
        if (btnRemoveBrandLogo) btnRemoveBrandLogo.disabled = !activeLogoId;
      }

      function removeLogoFromOverlays(logoId) {
        logoIdsByOverlay.forEach(function (id, index) {
          if (id !== logoId) return;
          logoIdsByOverlay[index] = null;
          const target = index === 0 ? previewLogo : previewLogo2;
          if (target) {
            target.hidden = true;
            target.removeAttribute('src');
          }
          if (activeLogoSlot === index) activeLogoId = null;
        });
        renderBrandGallery();
      }

      function makeLogoDraggable(logoEl) {
        if (!logoEl) return;
        logoEl.style.cursor = 'grab';
        logoEl.style.userSelect = 'none';
        
        const onDragStart = function (clientX, clientY) {
          isDraggingLogo = true;
          dragStart.x = clientX;
          dragStart.y = clientY;
          const state = getCurrentDragState();
          logoStartPos.x = state.x;
          logoStartPos.y = state.y;
          logoEl.style.cursor = 'grabbing';
          logoEl.style.transition = 'none';
        };

        const onDragMove = function (clientX, clientY) {
          if (!isDraggingLogo) return;
          const frame = document.getElementById('brand-preview-frame');
          if (!frame) return;
          const rect = frame.getBoundingClientRect();
          const deltaX = ((clientX - dragStart.x) / rect.width) * 100;
          const deltaY = ((clientY - dragStart.y) / rect.height) * 100;
          const state = getCurrentDragState();
          state.x = Math.max(0, Math.min(100, logoStartPos.x + deltaX));
          state.y = Math.max(0, Math.min(100, logoStartPos.y + deltaY));
          updateLogoTransform();
        };

        const onDragEnd = function () {
          if (isDraggingLogo) {
            isDraggingLogo = false;
            logoEl.style.cursor = 'grab';
            logoEl.style.transition = '';
            saveBrandSettings(document.getElementById('brand-save-status'));
          }
        };

        // Mouse events
        logoEl.onmousedown = function (e) {
          e.preventDefault();
          onDragStart(e.clientX, e.clientY);
        };

        document.addEventListener('mousemove', function (e) {
          onDragMove(e.clientX, e.clientY);
        });

        document.addEventListener('mouseup', onDragEnd);

        // Touch events
        logoEl.ontouchstart = function (e) {
          e.preventDefault();
          const touch = e.touches[0];
          onDragStart(touch.clientX, touch.clientY);
        };

        document.addEventListener('touchmove', function (e) {
          const touch = e.touches[0];
          onDragMove(touch.clientX, touch.clientY);
        }, { passive: false });

        document.addEventListener('touchend', onDragEnd);
      }

      // Marco Scren: frames decorativos de pantalla completa (arrastrables y redimensionables)
      const frameUpload = document.getElementById('frame-upload');
      const framePreview = document.getElementById('brand-preview-frame-img');
      const framePreviewBox = document.getElementById('brand-preview-frame');
      const frameScaleSlider = document.getElementById('frame-slider-scale');
      const frameScaleValue = document.getElementById('frame-scale-value');
      const removeFrameBtn = document.getElementById('btn-remove-frame');
      let frameItems = [
        { id: 'default-1', name: 'Marco 1', src: '/marcos/marco-1.png', type: 'default' },
        { id: 'default-2', name: 'Marco 2', src: '/marcos/marco-2.png', type: 'default' },
        { id: 'default-3', name: 'Marco 3', src: '/marcos/marco-3.png', type: 'default' }
      ];
      let activeFrameId = null;
      const frameDragState = { x: 50, y: 50, scale: 1.0 };
      const FRAME_MIN_SCALE = 0.2;
      const FRAME_MAX_SCALE = 1.0;
      const FRAME_HANDLE_SIZE = 12;
      let isDraggingFrame = false;
      let isResizingFrame = false;
      let frameDragStart = { x: 0, y: 0 };
      let frameStartPos = { x: 50, y: 50 };
      let frameStartScale = 1.0;
      let frameResizeDirection = '';

      function clampFrame(value, min, max) {
        return Math.min(max, Math.max(min, value));
      }

      function updateFrameTransform() {
        if (!framePreview) return;
        const s = clampFrame(frameDragState.scale, FRAME_MIN_SCALE, FRAME_MAX_SCALE);
        const fullBleed = s >= 1 && frameDragState.x === 50 && frameDragState.y === 50;
        framePreview.style.left = fullBleed ? '0' : frameDragState.x + '%';
        framePreview.style.top = fullBleed ? '0' : frameDragState.y + '%';
        framePreview.style.transform = fullBleed ? 'none' : 'translate(-50%, -50%) scale(' + s + ')';
        if (frameScaleSlider) {
          const sliderValue = String(Math.round(s * 100));
          if (frameScaleSlider.value !== sliderValue) frameScaleSlider.value = sliderValue;
        }
        if (frameScaleValue) frameScaleValue.textContent = Math.round(s * 100) + '%';
      }

      function createFrameHandles() {
        if (!framePreviewBox) return;
        document.querySelectorAll('.frame-resize-handle').forEach(function (h) { h.remove(); });
        if (!framePreview || framePreview.hidden) return;
        const directions = ['tl', 'tr', 'bl', 'br', 't', 'b', 'l', 'r'];
        directions.forEach(function (dir) {
          const handle = document.createElement('div');
          handle.className = 'frame-resize-handle';
          handle.dataset.dir = dir;
          handle.style.cssText = 'position:absolute;width:' + FRAME_HANDLE_SIZE + 'px;height:' + FRAME_HANDLE_SIZE + 'px;background:#6B36C6;border:2px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.3);z-index:1000;pointer-events:auto;';
          switch (dir) {
            case 'tl': handle.style.left = '0'; handle.style.top = '0'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'nwse-resize'; break;
            case 'tr': handle.style.right = '0'; handle.style.top = '0'; handle.style.transform = 'translate(50%,-50%)'; handle.style.cursor = 'nesw-resize'; break;
            case 'bl': handle.style.left = '0'; handle.style.bottom = '0'; handle.style.transform = 'translate(-50%,50%)'; handle.style.cursor = 'nesw-resize'; break;
            case 'br': handle.style.right = '0'; handle.style.bottom = '0'; handle.style.transform = 'translate(50%,50%)'; handle.style.cursor = 'nwse-resize'; break;
            case 't': handle.style.left = '50%'; handle.style.top = '0'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'ns-resize'; break;
            case 'b': handle.style.left = '50%'; handle.style.bottom = '0'; handle.style.transform = 'translate(-50%,50%)'; handle.style.cursor = 'ns-resize'; break;
            case 'l': handle.style.left = '0'; handle.style.top = '50%'; handle.style.transform = 'translate(-50%,-50%)'; handle.style.cursor = 'ew-resize'; break;
            case 'r': handle.style.right = '0'; handle.style.top = '50%'; handle.style.transform = 'translate(50%,-50%)'; handle.style.cursor = 'ew-resize'; break;
          }
          handle.addEventListener('mousedown', function (e) {
            e.preventDefault();
            e.stopPropagation();
            startFrameResize(e.clientX, e.clientY, dir);
          });
          handle.addEventListener('touchstart', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const touch = e.touches[0];
            startFrameResize(touch.clientX, touch.clientY, dir);
          }, { passive: false });
          framePreviewBox.appendChild(handle);
        });
        updateFrameHandles();
      }

      function positionFrameHandle(handle, left, top, right, bottom) {
        const size = FRAME_HANDLE_SIZE;
        const dir = handle.dataset.dir;
        switch (dir) {
          case 'tl': handle.style.left = (left - size/2) + 'px'; handle.style.top = (top - size/2) + 'px'; break;
          case 'tr': handle.style.left = (right - size/2) + 'px'; handle.style.top = (top - size/2) + 'px'; break;
          case 'bl': handle.style.left = (left - size/2) + 'px'; handle.style.top = (bottom - size/2) + 'px'; break;
          case 'br': handle.style.left = (right - size/2) + 'px'; handle.style.top = (bottom - size/2) + 'px'; break;
          case 't': handle.style.left = (left + (right - left)/2 - size/2) + 'px'; handle.style.top = (top - size/2) + 'px'; break;
          case 'b': handle.style.left = (left + (right - left)/2 - size/2) + 'px'; handle.style.top = (bottom - size/2) + 'px'; break;
          case 'l': handle.style.left = (left - size/2) + 'px'; handle.style.top = (top + (bottom - top)/2 - size/2) + 'px'; break;
          case 'r': handle.style.left = (right - size/2) + 'px'; handle.style.top = (top + (bottom - top)/2 - size/2) + 'px'; break;
        }
      }

      function updateFrameHandles() {
        if (!framePreviewBox) return;
        const handles = framePreviewBox.querySelectorAll('.frame-resize-handle');
        if (!framePreview || framePreview.hidden) {
          handles.forEach(function (h) { h.remove(); });
          return;
        }
        if (handles.length === 0) {
          createFrameHandles();
          return;
        }
        const frameRect = framePreview.getBoundingClientRect();
        const boxRect = framePreviewBox.getBoundingClientRect();
        const left = Math.max(frameRect.left, boxRect.left);
        const top = Math.max(frameRect.top, boxRect.top);
        const right = Math.min(frameRect.right, boxRect.right);
        const bottom = Math.min(frameRect.bottom, boxRect.bottom);
        handles.forEach(function (h) {
          positionFrameHandle(h, left, top, right, bottom);
        });
      }

      function startFrameResize(clientX, clientY, dir) {
        isResizingFrame = true;
        frameResizeDirection = dir;
        frameDragStart.x = clientX;
        frameDragStart.y = clientY;
        frameStartScale = frameDragState.scale;
        frameStartPos.x = frameDragState.x;
        frameStartPos.y = frameDragState.y;
        if (framePreview) framePreview.style.transition = 'none';
        document.body.style.userSelect = 'none';
      }

      function doFrameResize(clientX, clientY) {
        if (!isResizingFrame || !framePreviewBox) return;
        const boxRect = framePreviewBox.getBoundingClientRect();
        const deltaX = ((clientX - frameDragStart.x) / boxRect.width) * 100;
        const deltaY = ((clientY - frameDragStart.y) / boxRect.height) * 100;
        const dir = frameResizeDirection;
        let scaleX = frameStartScale;
        let scaleY = frameStartScale;
        if (dir.indexOf('l') !== -1 || dir.indexOf('r') !== -1) {
          scaleX = frameStartScale + (dir.indexOf('r') !== -1 ? deltaX : -deltaX) / 100;
        }
        if (dir.indexOf('t') !== -1 || dir.indexOf('b') !== -1) {
          scaleY = frameStartScale + (dir.indexOf('b') !== -1 ? deltaY : -deltaY) / 100;
        }
        const newScale = (dir.indexOf('t') !== -1 || dir.indexOf('b') !== -1) && (dir.indexOf('l') !== -1 || dir.indexOf('r') !== -1)
          ? (scaleX + scaleY) / 2
          : (scaleX !== frameStartScale ? scaleX : scaleY);
        frameDragState.scale = clampFrame(newScale, FRAME_MIN_SCALE, FRAME_MAX_SCALE);
        // Resize around the existing center. Moving X/Y while resizing a corner
        // made the frame drift and left gaps on the opposite screen edges.
        frameDragState.x = frameStartPos.x;
        frameDragState.y = frameStartPos.y;
        updateFrameTransform();
      }

      function endFrameResize() {
        if (isResizingFrame) {
          isResizingFrame = false;
          frameResizeDirection = '';
          if (framePreview) framePreview.style.transition = '';
          document.body.style.userSelect = '';
          saveBrandSettings(document.getElementById('brand-save-status'));
        }
      }

      function makeFrameDraggable() {
        if (!framePreview) return;
        framePreview.style.cursor = 'grab';
        framePreview.style.userSelect = 'none';
        framePreview.style.touchAction = 'none';
        framePreview.draggable = false;

        const onDragStart = function (clientX, clientY) {
          if (!framePreview || framePreview.hidden) return;
          isDraggingFrame = true;
          frameDragStart.x = clientX;
          frameDragStart.y = clientY;
          frameStartPos.x = frameDragState.x;
          frameStartPos.y = frameDragState.y;
          framePreview.style.cursor = 'grabbing';
          framePreview.style.transition = 'none';
        };

        const onDragMove = function (clientX, clientY) {
          if (isResizingFrame) {
            doFrameResize(clientX, clientY);
            return;
          }
          if (!isDraggingFrame || !framePreviewBox) return;
          const rect = framePreviewBox.getBoundingClientRect();
          const deltaX = ((clientX - frameDragStart.x) / rect.width) * 100;
          const deltaY = ((clientY - frameDragStart.y) / rect.height) * 100;
          frameDragState.x = clampFrame(frameStartPos.x + deltaX, 0, 100);
          frameDragState.y = clampFrame(frameStartPos.y + deltaY, 0, 100);
          updateFrameTransform();
        };

        const onDragEnd = function () {
          if (isDraggingFrame) {
            isDraggingFrame = false;
            if (framePreview) {
              framePreview.style.cursor = 'grab';
              framePreview.style.transition = '';
            }
            document.body.style.userSelect = '';
            saveBrandSettings(document.getElementById('brand-save-status'));
          }
          endFrameResize();
        };

        framePreview.onmousedown = function (e) {
          if (e.target.classList.contains('frame-resize-handle')) return;
          e.preventDefault();
          onDragStart(e.clientX, e.clientY);
        };
        document.addEventListener('mousemove', function (e) { onDragMove(e.clientX, e.clientY); });
        document.addEventListener('mouseup', onDragEnd);

        framePreview.ontouchstart = function (e) {
          if (e.target.classList.contains('frame-resize-handle')) return;
          e.preventDefault();
          const touch = e.touches[0];
          onDragStart(touch.clientX, touch.clientY);
        };
        document.addEventListener('touchmove', function (e) {
          if (!isDraggingFrame && !isResizingFrame) return;
          e.preventDefault();
          const touch = e.touches[0];
          onDragMove(touch.clientX, touch.clientY);
        }, { passive: false });
        document.addEventListener('touchend', onDragEnd);
      }

      function renderFrameGallery() {
        const grid = document.getElementById('frame-gallery-grid');
        if (!grid) return;
        const customFrames = frameItems.filter(function (f) { return f.type === 'custom'; });
        const allFrames = [
          { id: 'default-1', name: 'Marco 1', src: '/marcos/marco-1.png', type: 'default' },
          { id: 'default-2', name: 'Marco 2', src: '/marcos/marco-2.png', type: 'default' },
          { id: 'default-3', name: 'Marco 3', src: '/marcos/marco-3.png', type: 'default' }
        ].concat(customFrames);
        grid.innerHTML = '';
        allFrames.forEach(function (frame) {
          const btn = document.createElement('div');
          btn.setAttribute('role', 'button');
          btn.tabIndex = 0;
          btn.dataset.frameId = frame.id;
          btn.dataset.frameSrc = frame.src;
          btn.dataset.frameName = frame.name;
          btn.className = 'frame-slot aspect-[9/16] rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80 flex items-center justify-center overflow-hidden hover:border-light-tertiary dark:hover:border-dark-tertiary transition-colors duration-state-change relative cursor-pointer';
          const isActive = frame.id === activeFrameId;
          if (isActive) {
            btn.classList.add('border-light-tertiary', 'dark:border-dark-tertiary', 'ring-2', 'ring-light-tertiary/40', 'dark:ring-dark-tertiary/40');
          }
          btn.innerHTML = '<img src="' + frame.src + '" alt="' + escHtml(frame.name) + '" class="w-full h-full object-cover">' +
            '<span class="absolute bottom-1 left-1 right-1 px-gutter-xs py-gutter-xxs rounded bg-dark-surface-container/80 text-dark-on-surface font-label text-label-xs text-center truncate">' + escHtml(frame.name) + '</span>' +
            (frame.type === 'custom' ? '<button type="button" class="delete-frame absolute top-1 right-1 w-5 h-5 rounded-full bg-light-error/90 dark:bg-dark-error/90 text-light-on-error dark:text-dark-on-error flex items-center justify-center" aria-label="Eliminar marco"><span class="material-symbols-outlined text-body-xs">close</span></button>' : '');
          grid.appendChild(btn);
        });
        grid.querySelectorAll('.frame-slot').forEach(function (slot) {
          slot.addEventListener('click', function (ev) {
            if (ev.target.closest('.delete-frame')) return;
            setActiveFrame(slot.dataset.frameId, slot.dataset.frameSrc, slot.dataset.frameName);
          });
          slot.addEventListener('keydown', function (ev) {
            if (ev.target !== slot) return;
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              setActiveFrame(slot.dataset.frameId, slot.dataset.frameSrc, slot.dataset.frameName);
            }
          });
          slot.querySelectorAll('.delete-frame').forEach(function (delBtn) {
            delBtn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              deleteCustomFrame(slot.dataset.frameId);
            });
          });
        });
        if (removeFrameBtn) removeFrameBtn.disabled = !activeFrameId;
      }

      function setActiveFrame(frameId, frameSrc, frameName, persist, fitToScreen) {
        const shouldSave = persist !== false;
        const shouldFitToScreen = fitToScreen === true || (fitToScreen === undefined && shouldSave);
        activeFrameId = frameId;
        if (shouldFitToScreen) {
          frameDragState.scale = 1;
          frameDragState.x = 50;
          frameDragState.y = 50;
        }
        if (framePreview) {
          framePreview.src = frameSrc;
          framePreview.hidden = false;
          framePreview.alt = frameName;
          framePreview.style.cursor = 'grab';
        }
        updateFrameTransform();
        renderFrameGallery();
        if (shouldSave) saveBrandSettings(document.getElementById('brand-save-status'));
      }

      function clearActiveFrame(persist) {
        const shouldSave = persist !== false;
        activeFrameId = null;
        if (framePreview) {
          framePreview.hidden = true;
          framePreview.removeAttribute('src');
          framePreview.alt = 'Sin marco';
        }
        document.querySelectorAll('.frame-resize-handle').forEach(function (h) { h.remove(); });
        renderFrameGallery();
        if (shouldSave) saveBrandSettings(document.getElementById('brand-save-status'));
      }

      async function deleteCustomFrame(frameId) {
        const statusEl = document.getElementById('brand-save-status');
        try {
          const res = await fetch('/api/brand/frames/' + encodeURIComponent(frameId), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok) throw new Error(data.error || 'No se pudo borrar el marco');
          frameItems = frameItems.filter(function (f) { return f.id !== frameId; });
          if (activeFrameId === frameId) {
            activeFrameId = null;
            if (framePreview) {
              framePreview.hidden = true;
              framePreview.removeAttribute('src');
              framePreview.alt = 'Sin marco';
            }
            document.querySelectorAll('.frame-resize-handle').forEach(function (h) { h.remove(); });
          }
          renderFrameGallery();
          await saveBrandSettings(statusEl);
          showBrandMessage(statusEl, 'Marco borrado', false);
        } catch (e) {
          showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo borrar el marco'), true);
        }
      }

      if (frameScaleSlider) {
        frameScaleSlider.addEventListener('input', function () {
          frameDragState.scale = clampFrame(Number(frameScaleSlider.value) / 100, FRAME_MIN_SCALE, FRAME_MAX_SCALE);
          updateFrameTransform();
        });
        frameScaleSlider.addEventListener('change', function () {
          saveBrandSettings(document.getElementById('brand-save-status'));
        });
      }

      if (removeFrameBtn) {
        removeFrameBtn.addEventListener('click', function () {
          const statusEl = document.getElementById('brand-save-status');
          if (!activeFrameId) {
            showBrandMessage(statusEl, 'No hay marco activo', true);
            return;
          }
          clearActiveFrame();
          showBrandMessage(statusEl, 'Marco quitado', false);
        });
      }

      if (frameUpload && framePreview) {
        frameUpload.addEventListener('change', async function () {
          const file = frameUpload.files && frameUpload.files[0];
          if (!file) return;
          const statusEl = document.getElementById('brand-save-status');
          try {
            const isPng = file.type === 'image/png' || /\.png$/i.test(file.name || '');
            if (!isPng) {
              showBrandMessage(statusEl, 'El marco debe ser una imagen PNG', true);
              return;
            }
            if (file.size > 10 * 1024 * 1024) {
              showBrandMessage(statusEl, 'El marco supera los 10 MB permitidos', true);
              return;
            }
            showBrandMessage(statusEl, 'Subiendo marco...', false);
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch('/api/brand/frames', { method: 'POST', body: formData, headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok || !data.frame) {
              throw new Error(data.error || 'No se pudo subir el marco');
            }
            frameItems.push({ id: data.frame.id, name: data.frame.name, src: data.frame.signedUrl, type: 'custom' });
            setActiveFrame(data.frame.id, data.frame.signedUrl, data.frame.name, false, true);
            await saveBrandSettings(statusEl);
          } catch (e) {
            showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo subir el marco'), true);
          } finally {
            frameUpload.value = '';
          }
        });
      }

      if (pngUpload && previewLogo) {
        pngUpload.addEventListener('change', async function () {
          const file = pngUpload.files && pngUpload.files[0];
          if (!file) return;
          const statusEl = document.getElementById('brand-save-status');
          try {
            const isPng = file.type === 'image/png' || /\.png$/i.test(file.name || '');
            if (!isPng) {
              showBrandMessage(statusEl, 'El logo debe ser una imagen PNG', true);
              return;
            }
            if (file.size > 5 * 1024 * 1024) {
              showBrandMessage(statusEl, 'El logo supera los 5 MB permitidos', true);
              return;
            }
            showBrandMessage(statusEl, 'Subiendo logo...', false);
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch('/api/brand/logos', { method: 'POST', body: formData, headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok || !data.logo) {
              throw new Error(data.error || 'No se pudo subir el logo');
            }
            brandLogos = brandLogos.filter(function (l) { return Number(l.slot) !== Number(data.logo.slot); });
            brandLogos.push(data.logo);
            brandLogos.sort(function (a, b) { return Number(a.slot) - Number(b.slot); });
            nextSlotIdx = brandLogos.length;
            activeLogoSlot = Number(data.logo.slot) === 0 ? 0 : 1;
            setActiveLogo(data.logo.id);
            await saveBrandSettings(statusEl);
          } catch (e) {
            showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo subir el logo'), true);
          } finally {
            pngUpload.value = '';
          }
        });
      }

      brandSlots.forEach(function (slot) {
        slot.addEventListener('click', async function (ev) {
          const slotIdx = Number(slot.dataset.slot || 0);
          const logo = brandLogos.find(function (l) { return Number(l.slot) === slotIdx; });
          if (!logo) return;
          const statusEl = document.getElementById('brand-save-status');
          if (ev.altKey) {
            try {
              const res = await fetch('/api/brand/logos/' + logo.id, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
              const data = await res.json().catch(function () { return {}; });
              if (!res.ok) throw new Error(data.error || 'No se pudo borrar el logo');
              brandLogos = brandLogos.filter(function (l) { return l.id !== logo.id; });
              removeLogoFromOverlays(logo.id);
              showBrandMessage(statusEl, 'Logo borrado', false);
            } catch (e) {
              showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo borrar el logo'), true);
            }
            return;
          }
          activeLogoSlot = slotIdx === 0 ? 0 : 1;
          setActiveLogo(logo.id);
          updateLogoTransform();
        });
      });

      const subSwitch = document.getElementById('subtitles-assign-switch');
      const subThumb = document.getElementById('subtitles-assign-thumb');
      const subAutoVoiceSwitch = document.getElementById('subtitles-auto-voice-switch');
      const subAutoVoiceThumb = document.getElementById('subtitles-auto-voice-thumb');
      const subAutoVoicePanel = document.getElementById('subtitles-auto-voice-panel');
      const subAutoLang = document.getElementById('subtitles-auto-lang');
      const subAutoMode = document.getElementById('subtitles-auto-mode');
      const subAutoEngineStatus = document.getElementById('subtitles-auto-engine-status');
      const previewSubtitle = document.getElementById('brand-preview-subtitle');
      const previewFrame = document.getElementById('brand-preview-frame');
      const subPos = document.getElementById('subtitles-position');
      let autoSubEngineReady = null;

      function applyAssignSwitch(on) {
        if (!subSwitch || !subThumb) return;
        subSwitch.setAttribute('aria-checked', String(!!on));
        subSwitch.classList.toggle('bg-light-primary', !!on);
        subSwitch.classList.toggle('dark:bg-dark-primary', !!on);
        subSwitch.classList.toggle('bg-light-outline', !on);
        subSwitch.classList.toggle('dark:bg-dark-outline', !on);
        subThumb.classList.toggle('translate-x-5', !!on);subThumb.classList.toggle('translate-x-1', !(!!on));
        if (previewSubtitle) previewSubtitle.hidden = !on;
      }

      function applyAutoVoiceSwitch(on) {
        const enabled = !!on;
        if (subAutoVoiceSwitch && subAutoVoiceThumb) {
          subAutoVoiceSwitch.setAttribute('aria-checked', String(enabled));
          subAutoVoiceSwitch.classList.toggle('bg-light-primary', enabled);
          subAutoVoiceSwitch.classList.toggle('dark:bg-dark-primary', enabled);
          subAutoVoiceSwitch.classList.toggle('bg-light-outline', !enabled);
          subAutoVoiceSwitch.classList.toggle('dark:bg-dark-outline', !enabled);
          subAutoVoiceThumb.classList.toggle('translate-x-5', enabled);
          subAutoVoiceThumb.classList.toggle('translate-x-1', !enabled);
        }
        if (subAutoVoicePanel) subAutoVoicePanel.hidden = !enabled;
        if (previewSubtitle) {
          previewSubtitle.textContent = enabled ? 'Subtítulos por voz activos' : 'Subtítulos';
        }
        if (subAutoEngineStatus) {
          const textSpan = subAutoEngineStatus.querySelector('span:last-child');
          if (textSpan) {
            if (autoSubEngineReady === false) {
              textSpan.textContent = 'El motor local no está disponible. Revisa que faster-whisper y su modelo estén instalados en el servidor de KIU CLIP.';
            } else {
              textSpan.textContent = 'Whisper local transcribirá automáticamente lo que se hable en cada clip.';
            }
          }
        }
      }

      if (subSwitch && subThumb) {
        subSwitch.addEventListener('click', function () {
          applyAssignSwitch(subSwitch.getAttribute('aria-checked') !== 'true');
        });
      }

      if (subAutoVoiceSwitch && subAutoVoiceThumb) {
        subAutoVoiceSwitch.addEventListener('click', function () {
          const next = subAutoVoiceSwitch.getAttribute('aria-checked') !== 'true';
          applyAutoVoiceSwitch(next);
          if (next && subSwitch && subSwitch.getAttribute('aria-checked') !== 'true') {
            applyAssignSwitch(true);
          }
          saveBrandSettings(document.getElementById('subtitles-save-status'));
        });
      }

      [subAutoLang, subAutoMode].forEach(function (el) {
        if (!el) return;
        el.addEventListener('change', function () {
          try {
            if (el === subAutoLang) localStorage.setItem('kiu_sub_auto_lang', el.value);
            if (el === subAutoMode) localStorage.setItem('kiu_sub_auto_mode', el.value);
          } catch (e) {}
          saveBrandSettings(document.getElementById('subtitles-save-status'));
        });
      });

      function applyFontClass(fontClass) {
        selectedFontClass = normalizeSubtitleFontClass(fontClass);
        document.querySelectorAll('.font-az-btn').forEach(function (other) {
          const isActive = other.dataset.fontClass === selectedFontClass;
          other.classList.toggle('underline', isActive);
          other.classList.toggle('decoration-2', isActive);
          other.classList.toggle('underline-offset-4', isActive);
          other.classList.toggle('decoration-light-primary', isActive);
          other.classList.toggle('dark:decoration-dark-primary', isActive);
        });
        if (previewSubtitle) {
          previewSubtitle.className = 'text-headline-md text-center text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs ' + selectedFontClass;
          const isTwoTone = selectedFontClass.includes('color-split-yellow-palette') || selectedFontClass.includes('color-split-yellow-white');
          setSubtitleColorMarkup(previewSubtitle, isTwoTone ? 'Aa' : 'Subtítulos', selectedFontClass, (document.getElementById('subtitles-color') || {}).value);
          previewSubtitle.style.fontFamily = subtitleFontFamily(selectedFontClass);
          previewSubtitle.style.fontWeight = selectedFontClass.includes('bold') ? '700' : selectedFontClass.includes('semibold') ? '600' : '500';
          previewSubtitle.style.fontStyle = selectedFontClass.includes('italic') ? 'italic' : 'normal';
          previewSubtitle.style.letterSpacing = selectedFontClass.includes('widest') ? '.12em' : selectedFontClass.includes('wider') ? '.08em' : 'normal';
          previewSubtitle.style.textTransform = selectedFontClass.includes('uppercase') ? 'uppercase' : 'none';
          playSubtitleMotion(previewSubtitle, selectedFontClass, previewSubtitle.textContent, true);
        }
        document.querySelectorAll('.font-az-btn').forEach(function (sample) {
          sample.style.fontFamily = subtitleFontFamily(sample.dataset.fontClass || '');
          sample.style.fontWeight = (sample.dataset.fontClass || '').includes('bold') ? '700' : (sample.dataset.fontClass || '').includes('semibold') ? '600' : '500';
          sample.style.fontStyle = (sample.dataset.fontClass || '').includes('italic') ? 'italic' : 'normal';
          sample.style.letterSpacing = (sample.dataset.fontClass || '').includes('widest') ? '.12em' : (sample.dataset.fontClass || '').includes('wider') ? '.08em' : 'normal';
          sample.style.textTransform = (sample.dataset.fontClass || '').includes('uppercase') ? 'uppercase' : 'none';
          if ((sample.dataset.fontClass || '').includes('color-split-yellow-palette') || (sample.dataset.fontClass || '').includes('color-split-yellow-white')) {
            setSubtitleColorMarkup(sample, sample.dataset.sampleText || 'Aa', sample.dataset.fontClass || '', (document.getElementById('subtitles-color') || {}).value);
          }
        });
      }

      document.querySelectorAll('.font-az-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyFontClass(btn.dataset.fontClass || 'font-sans-heavy font-bold');
        });
      });

      function applySubtitlePosition() {
        if (!subPos || !previewFrame) return;
        previewFrame.classList.remove('justify-start', 'justify-center', 'justify-end');
        if (subPos.value === 'start') previewFrame.classList.add('justify-start');
        else if (subPos.value === 'end') previewFrame.classList.add('justify-end');
        else previewFrame.classList.add('justify-center');
      }

      if (subPos && previewFrame) {
        subPos.addEventListener('change', applySubtitlePosition);
      }

      const brandColorInput = document.getElementById('subtitles-color');
      const brandColorVal = document.getElementById('subtitles-color-value');
      const editorColorInput = document.getElementById('sub-editor-color');
      const editorColorVal = document.getElementById('sub-editor-color-value');

      function applySubtitleColor(hex) {
        const upper = hex.toUpperCase();
        if (previewSubtitle) {
          previewSubtitle.style.color = upper;
          if (selectedFontClass.includes('color-split-yellow-palette') || selectedFontClass.includes('color-split-yellow-white')) {
            setSubtitleColorMarkup(previewSubtitle, previewSubtitle.textContent || 'Aa', selectedFontClass, upper);
          }
        }
        document.querySelectorAll('.font-az-btn').forEach(function (sample) {
          const sampleClass = sample.dataset.fontClass || '';
          if (sampleClass.includes('color-split-yellow-palette') || sampleClass.includes('color-split-yellow-white')) {
            setSubtitleColorMarkup(sample, sample.dataset.sampleText || 'Aa', sampleClass, upper);
          }
        });
        const editorText = document.getElementById('sub-editor-preview-text');
        if (editorText) editorText.style.color = upper;
        if (brandColorInput) brandColorInput.value = hex;
        if (brandColorVal) brandColorVal.textContent = upper;
        if (editorColorInput) editorColorInput.value = hex;
        if (editorColorVal) editorColorVal.textContent = upper;
      }

      if (brandColorInput) {
        brandColorInput.addEventListener('input', function () { applySubtitleColor(brandColorInput.value); });
      }
      if (editorColorInput) {
        editorColorInput.addEventListener('input', function () { applySubtitleColor(editorColorInput.value); });
      }

      const brandSizeInput = document.getElementById('subtitles-size');
      const brandSizeVal = document.getElementById('subtitles-size-value');
      const brandSizeDec = document.getElementById('subtitles-size-dec');
      const brandSizeInc = document.getElementById('subtitles-size-inc');

      function applySubtitleSize(px) {
        const clamped = Math.max(12, Math.min(36, Number(px) || 18));
        if (previewSubtitle) previewSubtitle.style.fontSize = clamped + 'px';
        const editorText = document.getElementById('sub-editor-preview-text');
        if (editorText) editorText.style.fontSize = clamped + 'px';
        if (brandSizeInput) brandSizeInput.value = String(clamped);
        if (brandSizeVal) brandSizeVal.textContent = clamped + 'px';
        const editorSize = document.getElementById('sub-editor-size');
        if (editorSize) editorSize.value = String(clamped);
      }

      if (brandSizeInput) {
        brandSizeInput.addEventListener('input', function () { applySubtitleSize(brandSizeInput.value); });
      }
      if (brandSizeDec && brandSizeInput) {
        brandSizeDec.addEventListener('click', function () { applySubtitleSize(Number(brandSizeInput.value) - 2); });
      }
      if (brandSizeInc && brandSizeInput) {
        brandSizeInc.addEventListener('click', function () { applySubtitleSize(Number(brandSizeInput.value) + 2); });
      }

      function collectBrandSettings() {
        const srcEl = document.getElementById('brand-source-input');
        const state0 = logoDragStates[0] || { x: 50, y: 18, scale: 1.0 };
        const state1 = logoDragStates[1] || { x: 80, y: 80, scale: 0.7 };
        return {
          lastSourceName: srcEl ? srcEl.value.trim() : '',
          activeLogoId: logoIdsByOverlay[0],
          activeLogo2Id: logoIdsByOverlay[1],
          activeLogoSlot: activeLogoSlot,
          logoScale: Math.round(state0.scale * 100),
          logoX: Math.round(state0.x),
          logoY: Math.round(state0.y),
          logo2Scale: Math.round(state1.scale * 100),
          logo2X: Math.round(state1.x),
          logo2Y: Math.round(state1.y),
          activeFrameId: activeFrameId,
          frameScale: Math.round(frameDragState.scale * 100),
          frameX: Math.round(frameDragState.x),
          frameY: Math.round(frameDragState.y),
          subtitleAssign: subSwitch ? subSwitch.getAttribute('aria-checked') === 'true' : true,
          subtitleAutoGenerate: subAutoVoiceSwitch ? subAutoVoiceSwitch.getAttribute('aria-checked') === 'true' : false,
          subtitleAutoLang: subAutoLang ? subAutoLang.value : 'es',
          subtitleAutoMode: subAutoMode ? subAutoMode.value : 'phrases',
          subtitleFontClass: selectedFontClass,
          subtitlePosition: subPos ? subPos.value : 'center',
          subtitleColor: brandColorInput ? brandColorInput.value.toUpperCase() : '#D3BBFF',
          subtitleSize: brandSizeInput ? Number(brandSizeInput.value) : 18,
          subtitleCaps: (document.getElementById('sub-editor-caps') || {}).getAttribute?.('aria-checked') === 'true',
        };
      }

      function applyBrandData(data) {
        if (!data) return;
        const s = data.settings || {};
        if (typeof data.autoSubtitleEngineConfigured === 'boolean') {
          autoSubEngineReady = data.autoSubtitleEngineConfigured;
        }
        window.__brandSettings = Object.assign({}, window.__brandSettings || {}, s);
        if (Array.isArray(data.logos)) brandLogos = data.logos;
        window.__brandLogos = brandLogos;
        if (Array.isArray(data.frames)) {
          const customFrames = data.frames.filter(function (f) { return f.type === 'custom'; }).map(function (frame) {
            return Object.assign({}, frame, { src: frame.src || frame.signedUrl });
          });
          frameItems = [
            { id: 'default-1', name: 'Marco 1', src: '/marcos/marco-1.png', type: 'default' },
            { id: 'default-2', name: 'Marco 2', src: '/marcos/marco-2.png', type: 'default' },
            { id: 'default-3', name: 'Marco 3', src: '/marcos/marco-3.png', type: 'default' }
          ].concat(customFrames);
          window.__brandFrames = frameItems;
        }
        logoIdsByOverlay[0] = s.activeLogoId || null;
        logoIdsByOverlay[1] = s.activeLogo2Id || null;
        // Si borraron un logo directamente en la base de datos, limpiar referencias huérfanas.
        for (let slot = 0; slot < 2; slot += 1) {
          if (logoIdsByOverlay[slot] && !brandLogos.some(function (l) { return l.id === logoIdsByOverlay[slot]; })) {
            logoIdsByOverlay[slot] = null;
          }
        }
        // Restaurar posición del logo principal (slot 0)
        if (s.logoX != null) logoDragStates[0].x = Number(s.logoX);
        if (s.logoY != null) logoDragStates[0].y = Number(s.logoY);
        if (s.logoScale != null) logoDragStates[0].scale = Number(s.logoScale) / 100;
        // Restaurar posición del logo secundario (slot 1)
        if (s.logo2X != null) logoDragStates[1].x = Number(s.logo2X);
        if (s.logo2Y != null) logoDragStates[1].y = Number(s.logo2Y);
        if (s.logo2Scale != null) logoDragStates[1].scale = Number(s.logo2Scale) / 100;
        // Restaurar slot activo
        if (s.activeLogoSlot != null) activeLogoSlot = Number(s.activeLogoSlot);
        updateLogoTransform();
        if (typeof syncBrandLogoScaleUI === 'function') syncBrandLogoScaleUI();
        applyAssignSwitch(s.subtitleAssign !== false);
        if (subAutoLang) {
          var savedLang = s.subtitleAutoLang || '';
          try { savedLang = localStorage.getItem('kiu_sub_auto_lang') || savedLang; } catch (e) {}
          if (savedLang) subAutoLang.value = savedLang;
        }
        if (subAutoMode) {
          var savedMode = s.subtitleAutoMode || '';
          try { savedMode = localStorage.getItem('kiu_sub_auto_mode') || savedMode; } catch (e) {}
          if (savedMode) subAutoMode.value = savedMode;
        }
        applyAutoVoiceSwitch(s.subtitleAutoGenerate === true);
        if (s.subtitleFontClass) applyFontClass(s.subtitleFontClass);
        if (subPos && s.subtitlePosition) {
          subPos.value = s.subtitlePosition;
          applySubtitlePosition();
        }
        if (s.subtitleColor) applySubtitleColor(s.subtitleColor);
        if (s.subtitleSize != null) applySubtitleSize(s.subtitleSize);
        if (s.frameScale != null) {
          frameDragState.scale = clampFrame(Number(s.frameScale) / 100, FRAME_MIN_SCALE, FRAME_MAX_SCALE);
        }
        if (s.frameX != null) frameDragState.x = clampFrame(Number(s.frameX), 0, 100);
        if (s.frameY != null) frameDragState.y = clampFrame(Number(s.frameY), 0, 100);
        if (frameScaleSlider) frameScaleSlider.value = String(Math.round(frameDragState.scale * 100));
        updateFrameTransform();
        if (typeof renderFrameGallery === 'function') renderFrameGallery();
        const srcEl = document.getElementById('brand-source-input');
        if (srcEl && s.lastSourceName) srcEl.value = s.lastSourceName;
        const edPos = document.getElementById('sub-editor-position');
        if (edPos && s.subtitlePosition) edPos.value = s.subtitlePosition;
        const edFrame = document.getElementById('sub-editor-preview-frame');
        if (edFrame && s.subtitlePosition) {
          edFrame.classList.remove('justify-start', 'justify-center', 'justify-end');
          edFrame.classList.add(s.subtitlePosition === 'start' ? 'justify-start' : s.subtitlePosition === 'end' ? 'justify-end' : 'justify-center');
        }
        if (typeof setSubCaps === 'function') setSubCaps(s.subtitleCaps === true);
        for (let slot = 0; slot < 2; slot += 1) {
          const target = slot === 0 ? previewLogo : previewLogo2;
          const logo = brandLogos.find(function (item) { return item.id === logoIdsByOverlay[slot]; });
          if (!target) continue;
          if (logo && logo.signedUrl) {
            target.src = logo.signedUrl;
            target.style.width = '35%';
            target.hidden = false;
            makeLogoDraggable(target);
            target.style.left = logoDragStates[slot].x + '%';
            target.style.top = logoDragStates[slot].y + '%';
            target.style.transform = 'translate(-50%, -50%) scale(' + logoDragStates[slot].scale + ')';
          } else {
            target.hidden = true;
            target.removeAttribute('src');
          }
        }
        activeLogoId = logoIdsByOverlay[activeLogoSlot] || null;
        if (btnRemoveBrandLogo) btnRemoveBrandLogo.disabled = !activeLogoId;
        renderBrandGallery();
        if (s.activeFrameId) {
          const frame = frameItems.find(function (f) { return f.id === s.activeFrameId; });
          if (frame) setActiveFrame(frame.id, frame.src, frame.name, false);
          else clearActiveFrame(false);
        } else {
          clearActiveFrame(false);
        }
      }

      async function saveBrandSettings(statusEl) {
        if (statusEl) showBrandMessage(statusEl, 'Guardando...', false);
        try {
          const res = await fetch('/api/brand', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify(collectBrandSettings()),
          });
          const data = await res.json().catch(function () { return {}; });
          if (!res.ok) throw new Error(data.error || 'No se pudo guardar tu marca');
          applyBrandData(data);
          if (statusEl) showBrandMessage(statusEl, 'Guardado', false);
          return true;
        } catch (e) {
          if (statusEl) showBrandMessage(statusEl, (e && e.message ? e.message : 'No se pudo guardar tu marca'), true);
          return false;
        }
      }

      async function loadBrandSettings() {
        try {
          const res = await fetch('/api/brand');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          applyBrandData(data);
        } catch (e) {}
      }

      const btnSaveBrand = document.getElementById('btn-save-brand');
      const brandSaveStatus = document.getElementById('brand-save-status');
      if (btnSaveBrand) {
        btnSaveBrand.addEventListener('click', function () {
          saveBrandSettings(brandSaveStatus);
        });
      }

      const btnSaveSubtitles = document.getElementById('btn-save-subtitles');
      const subtitlesSaveStatus = document.getElementById('subtitles-save-status');
      if (btnSaveSubtitles) {
        btnSaveSubtitles.addEventListener('click', function () {
          saveBrandSettings(subtitlesSaveStatus);
        });
      }

      loadBrandSettings();

      const captureBtnBrand = document.getElementById('btn-toggle-capture-brand');
      const captureIconBrand = document.getElementById('capture-icon-brand');
      const captureLabelBrand = document.getElementById('capture-label-brand');
      if (captureBtnBrand) {
        captureBtnBrand.addEventListener('click', async function () {
          if (activeSessionId) {
            captureBtnBrand.disabled = true;
            if (captureLabelBrand) captureLabelBrand.textContent = 'Generando clips';
            try {
              const res = await fetch('/api/capture-sessions/' + activeSessionId + '/process', {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': getCsrfToken() },
              });
              const data = await res.json().catch(function () { return {}; });
              if (data.mode === 'completed') {
                finishLiveSlotForSession(activeSessionId).forEach(refreshSlotMedia);
                applySessionStatus('delivered');
                if (captureLabelBrand) captureLabelBrand.textContent = 'Iniciar captura';
                if (captureIconBrand) captureIconBrand.textContent = 'radio_button_unchecked';
              } else if (data.mode === 'queued') {
                applySessionStatus('editing');
                if (prodStatusText) prodStatusText.textContent = 'Captura en cola para procesamiento';
                if (captureLabelBrand) captureLabelBrand.textContent = 'Detener captura';
                startSessionPolling();
              } else {
                applySessionStatus(data.status || 'failed');
                if (prodStatusText) prodStatusText.textContent = data.error || 'No se pudieron generar los clips';
                if (captureLabelBrand) captureLabelBrand.textContent = 'Iniciar captura';
                if (captureIconBrand) captureIconBrand.textContent = 'radio_button_unchecked';
              }
            } catch (e) {
              if (prodStatusText) prodStatusText.textContent = 'No se pudo conectar con el servidor';
              if (captureLabelBrand) captureLabelBrand.textContent = 'Detener captura';
            } finally {
              captureBtnBrand.disabled = false;
            }
            return;
          }

          const brandSourceInputEl = document.getElementById('brand-source-input');
          const namePref = brandSourceInputEl ? brandSourceInputEl.value.trim() : '';
          const src = connectedSources.find(function (s) { return s.name === namePref; }) || connectedSources[connectedSources.length - 1];
          if (!src) {
            if (prodStatusText) prodStatusText.textContent = 'Conecta una fuente primero en Inicio';
            showBrandMessage(brandSaveStatus, 'Conecta una fuente primero en Inicio', true);
            return;
          }

          captureBtnBrand.disabled = true;
          if (captureLabelBrand) captureLabelBrand.textContent = 'Iniciando captura';
          try {
            const res = await fetch('/api/capture-sessions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ sourceId: src.id }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok || !data.session) {
              if (prodStatusText) prodStatusText.textContent = data.error || 'No se pudo iniciar la captura';
              if (captureLabelBrand) captureLabelBrand.textContent = 'Iniciar captura';
              return;
            }
            activeSessionId = data.session.id;
            if (!activeSessionsList.some(function (x) { return x.id === data.session.id; })) {
              activeSessionsList.push(data.session);
            }
            const liveSlot = playerSlots.find(function (sl) { return sl.sourceId === src.id; }) || playerSlots.find(function (sl) { return !sl.sourceId; }) || playerSlots[selectedPlayerIdx];
            if (liveSlot) {
              liveSlot.sourceId = src.id;
              liveSlot.sessionId = data.session.id;
              liveSlot.state = 'live';
              selectedPlayerIdx = playerSlots.indexOf(liveSlot);
              refreshSlotMedia(selectedPlayerIdx);
              syncControlsToSelectedSlot();
            }
            if (captureIconBrand) captureIconBrand.textContent = 'stop_circle';
            if (captureLabelBrand) captureLabelBrand.textContent = 'Detener captura';
            switchView('inicio');
            window.scrollTo(0, 0);
            applySessionStatus(data.session.status || 'capturing');
            startSessionPolling();
          } catch (e) {
            if (prodStatusText) prodStatusText.textContent = 'No se pudo conectar con el servidor';
            if (captureLabelBrand) captureLabelBrand.textContent = 'Iniciar captura';
          } finally {
            captureBtnBrand.disabled = false;
          }
        });
      }

      // Editor de subtítulos
      const formAddSub = document.getElementById('form-add-subtitle');
      const cuesList = document.getElementById('sub-cues-list');
      const subEditorText = document.getElementById('sub-editor-preview-text');
      const subEditorFrame = document.getElementById('sub-editor-preview-frame');
      const subEditorScrubber = document.getElementById('sub-editor-scrubber');
      const subEditorTimeCur = document.getElementById('sub-editor-time-current');
      const subEditorSize = document.getElementById('sub-editor-size');
      const subEditorPos = document.getElementById('sub-editor-position');
      const subEditorCaps = document.getElementById('sub-editor-caps');
      const subEditorCapsThumb = document.getElementById('sub-editor-caps-thumb');
      let cuesCount = 0;

      const subEditorTimeTotal = document.getElementById('sub-editor-time-total');
      const subCueStart = document.getElementById('sub-cue-start');
      const subCueEnd = document.getElementById('sub-cue-end');
      let currentSubFolder = null;
      let currentSubClip = null;
      let subScrubbing = false;

      function fmtSubTime(sec) {
        const s = Math.max(0, Math.round(Number(sec) || 0));
        return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }

      function parseSubTime(raw) {
        const text = String(raw || '').trim();
        if (!text) return null;
        const mmss = text.match(/^(\d+):([0-5]?\d)$/);
        if (mmss) return Number(mmss[1]) * 60 + Number(mmss[2]);
        if (/^\d+(\.\d+)?$/.test(text)) return Number(text);
        return null;
      }

      function showSubStatus(message, isError) {
        const el = document.getElementById('sub-editor-status');
        if (!el) return;
        el.textContent = message;
        el.hidden = false;
        el.classList.toggle('text-light-error', !!isError);
        el.classList.toggle('dark:text-dark-error', !!isError);
        el.classList.toggle('text-light-success', !isError);
        el.classList.toggle('dark:text-dark-success', !isError);
        if (el._subTimer) clearTimeout(el._subTimer);
        el._subTimer = setTimeout(function () { el.hidden = true; }, 3000);
      }

      function subClues() {
        if (!currentSubClip) return [];
        if (!Array.isArray(currentSubClip.cues)) currentSubClip.cues = [];
        return currentSubClip.cues;
      }

      function sortedSubCues() {
        return subClues().slice().sort(function (a, b) { return Number(a.start) - Number(b.start); });
      }

      function cueAtTime(t) {
        const cues = sortedSubCues();
        for (let i = 0; i < cues.length; i++) {
          if (t >= Number(cues[i].start) && t < Number(cues[i].end)) return cues[i];
        }
        return null;
      }

      function updateSubPreviewAt(t) {
        if (!subEditorText) return;
        const cue = cueAtTime(Number(t) || 0);
        subEditorText.textContent = cue ? cue.text : 'Subtítulos';
      }

      function subPreviewVideo(create) {
        if (!subEditorFrame) return null;
        let video = subEditorFrame.querySelector('.sub-editor-video');
        if (!video && create) {
          video = document.createElement('video');
          video.className = 'sub-editor-video absolute inset-0 w-full h-full object-cover';
          video.setAttribute('playsinline', '');
          video.muted = true;
          video.loop = true;
          video.preload = 'metadata';
          video.addEventListener('timeupdate', function () {
            if (subScrubbing) return;
            const t = video.currentTime || 0;
            if (subEditorScrubber) subEditorScrubber.value = String(Math.floor(t));
            if (subEditorTimeCur) subEditorTimeCur.textContent = fmtSubTime(t);
            updateSubPreviewAt(t);
          });
          subEditorFrame.insertBefore(video, subEditorText);
        }
        return video;
      }

      async function saveSubCues(backup) {
        if (!currentSubClip || !currentSubClip.id) throw new Error('Selecciona un clip para guardar los subtítulos');
        const payload = sortedSubCues().map(function (c) {
          return { start: Number(c.start), end: Number(c.end), text: String(c.text) };
        });
        const res = await fetch('/api/clips/' + encodeURIComponent(currentSubClip.id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify({ subtitleCues: payload }),
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok) {
          if (backup) currentSubClip.cues = backup;
          throw new Error(data.error || 'No se pudieron guardar los subtítulos');
        }
        currentSubClip.cues = payload;
        return payload;
      }

      async function saveSubStyle() {
        if (typeof collectBrandSettings !== 'function') return;
        try {
          await fetch('/api/brand', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify(collectBrandSettings()),
          });
        } catch (e) {}
      }

      function renderSubCues() {
        if (!cuesList) return;
        const cues = sortedSubCues();
        if (!currentSubClip || cues.length === 0) {
          cuesList.innerHTML = '<p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-md text-center">Sin líneas de subtítulos</p>';
          return;
        }
        cuesList.innerHTML = cues.map(function (cue) {
          return '<div class="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-xs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60">' +
            '<button type="button" data-sub-start="' + Number(cue.start) + '" class="sub-cue-select flex-1 text-left flex items-center gap-gutter-sm min-w-0"><span class="font-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0">' + fmtSubTime(cue.start) + ' - ' + fmtSubTime(cue.end) + '</span><span class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">' + escHtml(cue.text) + '</span></button>' +
            '<button type="button" data-sub-start="' + Number(cue.start) + '" data-sub-end="' + Number(cue.end) + '" aria-label="Eliminar línea" class="sub-cue-delete text-light-error dark:text-dark-error hover:opacity-80 shrink-0"><span class="material-symbols-outlined text-body-md" aria-hidden="true">delete</span></button>' +
          '</div>';
        }).join('');

        cuesList.querySelectorAll('.sub-cue-select').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const t = Number(btn.dataset.subStart || 0);
            if (subEditorScrubber) subEditorScrubber.value = String(Math.floor(t));
            if (subEditorTimeCur) subEditorTimeCur.textContent = fmtSubTime(t);
            updateSubPreviewAt(t);
            const video = subPreviewVideo(false);
            if (video && !video.hidden) {
              try { video.currentTime = t; } catch (e) {}
            }
          });
        });
        cuesList.querySelectorAll('.sub-cue-delete').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const backup = subClues().slice();
            const start = Number(btn.dataset.subStart);
            const end = Number(btn.dataset.subEnd);
            const idx = currentSubClip.cues.findIndex(function (c) { return Number(c.start) === start && Number(c.end) === end; });
            if (idx < 0) return;
            btn.disabled = true;
            currentSubClip.cues.splice(idx, 1);
            renderSubCues();
            try {
              await saveSubCues(backup);
              showSubStatus('Línea eliminada', false);
              updateSubPreviewAt(subEditorScrubber ? Number(subEditorScrubber.value) : 0);
            } catch (e) {
              renderSubCues();
              showSubStatus((e && e.message ? e.message : 'No se pudo eliminar la línea'), true);
            }
          });
        });
      }

      if (subEditorScrubber && subEditorTimeCur) {
        subEditorScrubber.addEventListener('input', function () {
          const t = Number(subEditorScrubber.value) || 0;
          subEditorTimeCur.textContent = fmtSubTime(t);
          updateSubPreviewAt(t);
          const video = subPreviewVideo(false);
          if (video && !video.hidden) {
            try { video.currentTime = t; } catch (e) {}
          }
        });
        subEditorScrubber.addEventListener('pointerdown', function () { subScrubbing = true; });
        subEditorScrubber.addEventListener('pointerup', function () { subScrubbing = false; });
        subEditorScrubber.addEventListener('change', function () { subScrubbing = false; });
      }

      if (subEditorFrame) {
        subEditorFrame.addEventListener('click', function () {
          const video = subPreviewVideo(false);
          if (!video || video.hidden) return;
          if (video.paused) {
            const played = video.play();
            if (played && played.catch) played.catch(function () {});
          } else {
            video.pause();
          }
        });
      }

      if (subEditorSize && subEditorText) {
        subEditorSize.addEventListener('input', function () {
          if (typeof applySubtitleSize === 'function') applySubtitleSize(subEditorSize.value);
          else subEditorText.style.fontSize = subEditorSize.value + 'px';
        });
        subEditorSize.addEventListener('change', function () { saveSubStyle(); });
      }

      if (subEditorPos && subEditorFrame) {
        subEditorPos.addEventListener('change', function () {
          subEditorFrame.classList.remove('justify-start', 'justify-center', 'justify-end');
          if (subEditorPos.value === 'start') subEditorFrame.classList.add('justify-start');
          else if (subEditorPos.value === 'end') subEditorFrame.classList.add('justify-end');
          else subEditorFrame.classList.add('justify-center');
          const marcaPos = document.getElementById('subtitles-position');
          if (marcaPos) {
            marcaPos.value = subEditorPos.value;
            if (typeof applySubtitlePosition === 'function') applySubtitlePosition();
          }
          saveSubStyle();
        });
      }

      function setSubCaps(on) {
        if (!subEditorCaps || !subEditorCapsThumb || !subEditorText) return;
        subEditorCaps.setAttribute('aria-checked', String(!!on));
        subEditorCaps.classList.toggle('bg-light-primary', !!on);
        subEditorCaps.classList.toggle('dark:bg-dark-primary', !!on);
        subEditorCaps.classList.toggle('bg-light-outline', !on);
        subEditorCaps.classList.toggle('dark:bg-dark-outline', !on);
        subEditorCapsThumb.classList.toggle('translate-x-5', !!on);subEditorCapsThumb.classList.toggle('translate-x-1', !(!!on));
        subEditorText.classList.toggle('uppercase', !!on);
      }

      if (subEditorCaps && subEditorCapsThumb && subEditorText) {
        subEditorCaps.addEventListener('click', function () {
          const next = subEditorCaps.getAttribute('aria-checked') !== 'true';
          setSubCaps(next);
          saveSubStyle();
        });
      }

      if (editorColorInput) {
        editorColorInput.addEventListener('change', function () { saveSubStyle(); });
      }

      if (formAddSub && cuesList) {
        formAddSub.addEventListener('submit', async function (e) {
          e.preventDefault();
          if (!currentSubClip) {
            showSubStatus('Selecciona un clip desde Clips o Revisión para editar sus subtítulos.', true);
            return;
          }
          const startSec = parseSubTime(subCueStart ? subCueStart.value : '');
          const endSec = parseSubTime(subCueEnd ? subCueEnd.value : '');
          const textInput = document.getElementById('sub-cue-text');
          const text = textInput ? textInput.value.trim() : '';
          if (startSec === null || endSec === null || endSec <= startSec) {
            showSubStatus('Revisa los tiempos: formato mm:ss y el fin mayor que el inicio.', true);
            return;
          }
          const dur = currentSubClip.durationSec != null ? Number(currentSubClip.durationSec) : null;
          if (dur !== null && dur > 0 && endSec > dur) {
            showSubStatus('El fin supera la duración del clip.', true);
            return;
          }
          if (!text) return;
          const backup = subClues().slice();
          subClues().push({ start: startSec, end: endSec, text: text });
          renderSubCues();
          try {
            await saveSubCues(backup);
          } catch (err) {
            renderSubCues();
            showSubStatus((err && err.message ? err.message : 'No se pudo guardar el subtítulo'), true);
            return;
          }
          if (textInput) textInput.value = '';
          if (subCueStart) subCueStart.value = fmtSubTime(endSec);
          if (subCueEnd) subCueEnd.value = fmtSubTime(endSec + 5);
          if (subEditorScrubber) subEditorScrubber.value = String(Math.floor(startSec));
          if (subEditorTimeCur) subEditorTimeCur.textContent = fmtSubTime(startSec);
          updateSubPreviewAt(startSec);
          const video = subPreviewVideo(false);
          if (video && !video.hidden) {
            try { video.currentTime = startSec; } catch (err) {}
          }
          showSubStatus('Subtítulo guardado', false);
        });
      }// Configuración: 3 niveles pro-clip con desplegable (sliders), publicación automática + iconos oficiales conectados y señales con checkbox
      const cfgLevelDefaults = {
        'equilibrado': { label: 'Nivel 1: Equilibrado', score: 25, audio: 45, motion: 40, pause: 5, minClips: 3 },
        'alta-frecuencia': { label: 'Nivel 2: Alta Frecuencia', score: 15, audio: 30, motion: 25, pause: 7, minClips: 6 },
        'precision': { label: 'Nivel 3: Precisión Destacada', score: 35, audio: 55, motion: 50, pause: 4, minClips: 2 }
      };
      const cfgLevelState = JSON.parse(JSON.stringify(cfgLevelDefaults));
      let activeCfgLevel = 'equilibrado';

      const cfgLevelCards = document.querySelectorAll('.cfg-level-card');
      const cfgLevelDrawer = document.getElementById('cfg-level-drawer');
      const cfgDrawerTitle = document.getElementById('cfg-drawer-title');
      const btnCfgResetLevel = document.getElementById('btn-cfg-reset-level');
      const cfgParamScore = document.getElementById('cfg-param-score');
      const cfgParamAudio = document.getElementById('cfg-param-audio');
      const cfgParamMotion = document.getElementById('cfg-param-motion');
      const cfgParamPause = document.getElementById('cfg-param-pause');
      const cfgParamMinClips = document.getElementById('cfg-param-min-clips');
      const cfgValScore = document.getElementById('cfg-val-score');
      const cfgValAudio = document.getElementById('cfg-val-audio');
      const cfgValMotion = document.getElementById('cfg-val-motion');
      const cfgValPause = document.getElementById('cfg-val-pause');
      const cfgValMinClips = document.getElementById('cfg-val-min-clips');

      const cfgConnectBtns = document.querySelectorAll('.cfg-connect-btn');
      const cfgConnectedIcons = document.getElementById('cfg-connected-icons');
      let socialConfigured = {};
      const cfgDefaultQuality = document.getElementById('cfg-default-quality');
      const cfgDefaultMin = document.getElementById('cfg-default-min');
      const cfgDefaultMax = document.getElementById('cfg-default-max');
      const cfgAutoPubSwitch = document.getElementById('cfg-auto-pub-switch');
      const cfgAutoPubThumb = document.getElementById('cfg-auto-pub-thumb');
      const cfgAutoSubsSwitch = document.getElementById('cfg-auto-subs-switch');
      const cfgAutoSubsThumb = document.getElementById('cfg-auto-subs-thumb');
      const cfgNotifSwitch = document.getElementById('cfg-notif-switch');
      const cfgNotifThumb = document.getElementById('cfg-notif-thumb');
      const btnCfgSave = document.getElementById('btn-cfg-save');
      const cfgSaveStatus = document.getElementById('cfg-save-status');

      function syncSliderLabels() {
        if (cfgValScore && cfgParamScore) cfgValScore.textContent = cfgParamScore.value + '%';
        if (cfgValAudio && cfgParamAudio) cfgValAudio.textContent = cfgParamAudio.value + '%';
        if (cfgValMotion && cfgParamMotion) cfgValMotion.textContent = cfgParamMotion.value + '%';
        if (cfgValPause && cfgParamPause) cfgValPause.textContent = cfgParamPause.value + 's';
        if (cfgValMinClips && cfgParamMinClips) cfgValMinClips.textContent = cfgParamMinClips.value;
      }

      [cfgParamScore, cfgParamAudio, cfgParamMotion, cfgParamPause, cfgParamMinClips].forEach(function (slider) {
        if (slider) {
          slider.addEventListener('input', function () {
            syncSliderLabels();
            saveCurrentLevelInputs();
          });
        }
      });

      function saveCurrentLevelInputs() {
        const st = cfgLevelState[activeCfgLevel];
        if (!st) return;
        if (cfgParamScore) st.score = Number(cfgParamScore.value) || st.score;
        if (cfgParamAudio) st.audio = Number(cfgParamAudio.value) || st.audio;
        if (cfgParamMotion) st.motion = Number(cfgParamMotion.value) || st.motion;
        if (cfgParamPause) st.pause = Number(cfgParamPause.value) || st.pause;
        if (cfgParamMinClips) st.minClips = Math.max(1, Number(cfgParamMinClips.value) || st.minClips);
      }

      function loadLevelIntoDrawer(levelKey) {
        const st = cfgLevelState[levelKey];
        if (!st) return;
        if (cfgDrawerTitle) cfgDrawerTitle.textContent = 'Parámetros — ' + st.label;
        if (cfgParamScore) cfgParamScore.value = st.score;
        if (cfgParamAudio) cfgParamAudio.value = st.audio;
        if (cfgParamMotion) cfgParamMotion.value = st.motion;
        if (cfgParamPause) cfgParamPause.value = st.pause;
        if (cfgParamMinClips) cfgParamMinClips.value = st.minClips;
        syncSliderLabels();
      }

      const btnCfgCloseDrawer = document.getElementById('btn-cfg-close-drawer');
      let cfgDrawerIdleTimer = null;

      function clearCfgDrawerIdleTimer() {
        if (cfgDrawerIdleTimer) {
          clearTimeout(cfgDrawerIdleTimer);
          cfgDrawerIdleTimer = null;
        }
      }

      function resetCfgDrawerIdleTimer() {
        clearCfgDrawerIdleTimer();
        if (cfgLevelDrawer && !cfgLevelDrawer.hidden) {
          cfgDrawerIdleTimer = setTimeout(function () {
            updateLevelCardsUI(false);
          }, 15000);
        }
      }

      function updateLevelCardsUI(openDrawer) {
        cfgLevelCards.forEach(function (card) {
          const isSelected = card.dataset.cfgLevel === activeCfgLevel;
          const isExpanded = isSelected && openDrawer;
          card.setAttribute('aria-expanded', String(isExpanded));
          const chev = card.querySelector('.cfg-level-chevron');
          if (chev) chev.textContent = isExpanded ? 'expand_less' : 'expand_more';

          if (isSelected) {
            card.classList.add('border-light-primary', 'dark:border-dark-primary', 'bg-light-primary/10', 'dark:bg-dark-primary/10');
            card.classList.remove('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60', 'bg-light-surface-container/60', 'dark:bg-dark-surface-container/60');
          } else {
            card.classList.remove('border-light-primary', 'dark:border-dark-primary', 'bg-light-primary/10', 'dark:bg-dark-primary/10');
            card.classList.add('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60', 'bg-light-surface-container/60', 'dark:bg-dark-surface-container/60');
          }
        });
        if (cfgLevelDrawer) cfgLevelDrawer.hidden = !openDrawer;
        if (openDrawer) {
          resetCfgDrawerIdleTimer();
        } else {
          clearCfgDrawerIdleTimer();
        }
      }

      if (btnCfgCloseDrawer) {
        btnCfgCloseDrawer.addEventListener('click', function () {
          updateLevelCardsUI(false);
        });
      }

      if (cfgLevelDrawer) {
        ['input', 'change', 'pointerdown', 'keydown', 'focusin'].forEach(function (evtName) {
          cfgLevelDrawer.addEventListener(evtName, resetCfgDrawerIdleTimer);
        });
      }

      // Enlace bidireccional de Duración Mínima y Máxima entre Inicio (Conectar fuente) y Configuración
      const inicioMinDuration = document.getElementById('input-min-duration');
      const inicioMaxDuration = document.getElementById('input-max-duration');

      function bindLinkedDurationInputs(sourceEl, targetEl) {
        if (!sourceEl || !targetEl) return;
        ['input', 'change'].forEach(function (evtName) {
          sourceEl.addEventListener(evtName, function () {
            if (targetEl.value !== sourceEl.value) {
              targetEl.value = sourceEl.value;
            }
          });
        });
      }
      bindLinkedDurationInputs(inicioMinDuration, cfgDefaultMin);
      bindLinkedDurationInputs(cfgDefaultMin, inicioMinDuration);
      bindLinkedDurationInputs(inicioMaxDuration, cfgDefaultMax);
      bindLinkedDurationInputs(cfgDefaultMax, inicioMaxDuration);

      cfgLevelCards.forEach(function (card) {
        card.addEventListener('click', function () {
          const targetLevel = card.dataset.cfgLevel;
          const wasOpenOnSame = cfgLevelDrawer && !cfgLevelDrawer.hidden && activeCfgLevel === targetLevel;
          saveCurrentLevelInputs();
          activeCfgLevel = targetLevel;
          loadLevelIntoDrawer(activeCfgLevel);
          updateLevelCardsUI(!wasOpenOnSame);
        });
      });

      if (btnCfgResetLevel) {
        btnCfgResetLevel.addEventListener('click', function () {
          cfgLevelState[activeCfgLevel] = JSON.parse(JSON.stringify(cfgLevelDefaults[activeCfgLevel]));
          loadLevelIntoDrawer(activeCfgLevel);
        });
      }

      function setCfgToggle(btn, thumb, on) {
        if (!btn || !thumb) return;
        btn.setAttribute('aria-checked', String(!!on));
        btn.classList.toggle('bg-light-primary', !!on);
        btn.classList.toggle('dark:bg-dark-primary', !!on);
        btn.classList.toggle('bg-light-outline', !on);
        btn.classList.toggle('dark:bg-dark-outline', !on);
        thumb.classList.toggle('translate-x-5', !!on);thumb.classList.toggle('translate-x-1', !(!!on));
      }

      function bindCfgToggle(btn, thumb, onChange) {
        if (!btn || !thumb) return;
        btn.addEventListener('click', function () {
          const next = btn.getAttribute('aria-checked') !== 'true';
          setCfgToggle(btn, thumb, next);
          if (typeof onChange === 'function') onChange(next);
        });
      }

      function syncPubSwitchFromState() {
        if (!pubAutoSwitch || !pubAutoThumb) return;
        const next = pubAutoEnabled === true;
        pubAutoSwitch.setAttribute('aria-checked', String(next));
        pubAutoSwitch.classList.toggle('bg-light-primary', next);
        pubAutoSwitch.classList.toggle('dark:bg-dark-primary', next);
        pubAutoSwitch.classList.toggle('bg-light-outline', !next);
        pubAutoSwitch.classList.toggle('dark:bg-dark-outline', !next);
        pubAutoThumb.classList.toggle('translate-x-5', next);pubAutoThumb.classList.toggle('translate-x-1', !(next));
      }

      function syncCfgAutoPubSwitch() {
        setCfgToggle(cfgAutoPubSwitch, cfgAutoPubThumb, pubAutoEnabled === true);
        syncPubSwitchFromState();
      }

      bindCfgToggle(cfgAutoSubsSwitch, cfgAutoSubsThumb, function (next) {
        saveCfgSettings({ autoSubs: next }).catch(function (e) {
          setCfgToggle(cfgAutoSubsSwitch, cfgAutoSubsThumb, !next);
          showCfgStatus((e && e.message ? e.message : 'No se pudo guardar'), true);
        });
      });
      bindCfgToggle(cfgNotifSwitch, cfgNotifThumb, function (next) {
        saveCfgSettings({ notifications: next }).catch(function (e) {
          setCfgToggle(cfgNotifSwitch, cfgNotifThumb, !next);
          showCfgStatus((e && e.message ? e.message : 'No se pudo guardar'), true);
        });
      });
      bindCfgToggle(cfgAutoPubSwitch, cfgAutoPubThumb, function (next) {
        setPubAutoEnabled(next);
        savePubSettings({ autoEnabled: next }).then(function () {
          syncCfgAutoPubSwitch();
        }).catch(function (e) {
          setPubAutoEnabled(false);
          syncCfgAutoPubSwitch();
          showCfgStatus((e && e.message ? e.message : 'No se pudo guardar la publicación automática'), true);
        });
      });

      const platformBrandSvgs = {
        'YouTube Shorts': '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><path fill="#FF0000" d="M21.8 8s-.2-1.4-.8-2c-.8-.8-1.6-.8-2-.9C16.2 5 12 5 12 5h0s-4.2 0-7 .1c-.4.1-1.2.1-2 .9-.6.6-.8 2-.8 2S2 9.6 2 11.2v1.5C2 14.3 2.2 16 2.2 16s.2 1.4.8 2c.8.8 1.8.8 2.2.9 1.6.1 6.8.2 6.8.2s4.2 0 7-.2c.4-.1 1.2-.1 2-.9.6-.6.8-2 .8-2s.2-1.6.2-3.2v-1.5C22 9.6 21.8 8 21.8 8z"/><path fill="#FFFFFF" d="M9.9 14.7V9.1l5.4 2.8-5.4 2.8z"/></svg>',
        'TikTok': '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><path fill="currentColor" d="M16.6 5.8c-.9-.6-1.5-1.6-1.7-2.8h-2.8v11.7c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5 1.1-2.5 2.5-2.5c.3 0 .5 0 .8.1V9.5c-.3 0-.5-.1-.8-.1-2.9 0-5.3 2.4-5.3 5.3S6.7 20 9.6 20s5.3-2.4 5.3-5.3V8.8c1.1.8 2.4 1.3 3.9 1.3V7.3c-.8 0-1.6-.6-2.2-1.5z"/></svg>',
        'Instagram Reels': '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#E1306C" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#E1306C" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="#E1306C"/></svg>',
        'Facebook Reels': '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#1877F2"/><path fill="#FFFFFF" d="M13.4 19v-6.3h2.1l.3-2.5h-2.4V8.6c0-.7.2-1.2 1.2-1.2h1.3V5.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.7v2.5h2.1V19h2.6z"/></svg>'
      };

      function renderConnectedDestIcons() {
        if (!cfgConnectedIcons) return;
        const connected = Array.from(cfgConnectBtns)
          .filter(function (b) { return b.dataset.connected === 'true'; })
          .map(function (b) { return b.dataset.cfgPlatform; });

        if (connected.length === 0) {
          cfgConnectedIcons.innerHTML = '<span data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin destinos conectados</span>';
          return;
        }
        cfgConnectedIcons.innerHTML = connected.map(function (platform) {
          const svg = platformBrandSvgs[platform] || '';
          return '<span title="' + platform + '" aria-label="' + platform + '" class="inline-flex items-center justify-center w-9 h-9 rounded border border-light-primary/50 dark:border-dark-primary/50 bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/90 text-light-on-surface dark:text-dark-on-surface">' + svg + '</span>';
        }).join('');
      }

      function setCfgConnected(btn, next) {
        const platform = btn.dataset.cfgPlatform;
        const statusEl = document.querySelector('[data-cfg-status="' + platform + '"]');
        btn.dataset.connected = String(next);
        if (next) {
          btn.textContent = 'Desconectar';
          btn.classList.remove('border-light-primary/60', 'dark:border-dark-primary/60', 'text-light-primary', 'dark:text-dark-primary');
          btn.classList.add('border-light-success/60', 'dark:border-dark-success/60', 'text-light-success', 'dark:text-dark-success');
          if (statusEl) {
            statusEl.textContent = 'Conectado';
            statusEl.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
            statusEl.classList.add('text-light-success', 'dark:text-dark-success');
          }
        } else {
          btn.textContent = 'Conectar';
          btn.classList.add('border-light-primary/60', 'dark:border-dark-primary/60', 'text-light-primary', 'dark:text-dark-primary');
          btn.classList.remove('border-light-success/60', 'dark:border-dark-success/60', 'text-light-success', 'dark:text-dark-success');
          if (statusEl) {
            statusEl.textContent = 'Sin conectar';
            statusEl.classList.add('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
            statusEl.classList.remove('text-light-success', 'dark:text-dark-success');
          }
        }
        renderConnectedDestIcons();
      }

      cfgConnectBtns.forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const platform = btn.dataset.cfgPlatform;
          const isConnected = btn.dataset.connected === 'true';
          const statusEl = document.getElementById('cfg-save-status');

          if (isConnected) {
            // Desconectar
            btn.disabled = true;
            try {
              const configured = socialConfigured && socialConfigured[platform] === true;
              if (configured) {
                const res = await fetch('/api/social/disconnect/' + encodeURIComponent(platform), { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
                if (!res.ok) throw new Error('No se pudo desconectar');
              }
              // Quitar de connected_platforms en app_settings
              const current = Array.from(cfgConnectBtns)
                .filter(function (b) { return b.dataset.connected === 'true'; })
                .map(function (b) { return b.dataset.cfgPlatform; })
                .filter(function (p) { return p !== platform; });
              await saveCfgSettings({ connectedPlatforms: current });
              setCfgConnected(btn, false);
              const pubPlatform = platform === 'Facebook' ? 'Facebook Reels' : platform;
              const pubBtn = document.querySelector('.pub-platform-btn[data-platform="' + pubPlatform + '"]');
              if (pubBtn && typeof setPlatformPressed === 'function') setPlatformPressed(pubBtn, false);
              showCfgStatus('Plataforma desconectada', false);
            } catch (e) {
              showCfgStatus((e && e.message ? e.message : 'No se pudo desconectar'), true);
            } finally {
              btn.disabled = false;
            }
          } else {
            // Conectar: si hay credenciales del servidor, OAuth real; si no, modo simulado
            if (socialConfigured && socialConfigured[platform] === true) {
              try {
                const res = await fetch('/api/social/connect?platform=' + encodeURIComponent(platform));
                const data = await res.json().catch(function () { return {}; });
                if (!res.ok) {
                  showCfgStatus(data.error || 'No se pudo iniciar la conexión con ' + platform, true);
                  return;
                }
                if (data.authorizeUrl) {
                  window.location.href = data.authorizeUrl;
                }
              } catch (e) {
                showCfgStatus((e && e.message ? e.message : 'No se pudo iniciar la conexión con ' + platform), true);
              }
            } else {
              showCfgStatus(
                'Conexión no configurada en el servidor. Configura las credenciales OAuth de ' +
                  platform +
                  ' para conectarla.',
                true
              );
            }
          }
        });
      });

      function showCfgStatus(message, isError) {
        if (!cfgSaveStatus) return;
        cfgSaveStatus.textContent = message;
        cfgSaveStatus.classList.toggle('text-light-error', !!isError);
        cfgSaveStatus.classList.toggle('dark:text-dark-error', !!isError);
        cfgSaveStatus.classList.toggle('text-light-success', !isError);
        cfgSaveStatus.classList.toggle('dark:text-dark-success', !isError);
        cfgSaveStatus.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
        if (cfgSaveStatus._cfgTimer) clearTimeout(cfgSaveStatus._cfgTimer);
        cfgSaveStatus._cfgTimer = setTimeout(function () { cfgSaveStatus.textContent = ''; }, 3000);
      }

      function collectCfgSettings() {
        saveCurrentLevelInputs();
        return {
          levels: JSON.parse(JSON.stringify(cfgLevelState)),
          activeLevel: activeCfgLevel,
          defaultQuality: cfgDefaultQuality ? cfgDefaultQuality.value : '720/480',
          defaultMin: cfgDefaultMin ? Number(cfgDefaultMin.value) || 5 : 5,
          defaultMax: cfgDefaultMax ? Number(cfgDefaultMax.value) || 60 : 60,
          connectedPlatforms: Array.from(cfgConnectBtns)
            .filter(function (b) { return b.dataset.connected === 'true'; })
            .map(function (b) { return b.dataset.cfgPlatform; }),
          signals: Array.from(document.querySelectorAll('.cfg-signal-checkbox:checked')).map(function (c) { return c.value; }),
          autoSubs: cfgAutoSubsSwitch ? cfgAutoSubsSwitch.getAttribute('aria-checked') === 'true' : true,
          notifications: cfgNotifSwitch ? cfgNotifSwitch.getAttribute('aria-checked') === 'true' : true,
        };
      }

      function setCfgQualitySelect(el, quality) {
        if (!el || !quality) return;
        const variants = [quality, 'Captura ' + quality];
        for (let i = 0; i < variants.length; i++) {
          el.value = variants[i];
          if (el.value === variants[i]) return;
        }
      }

      function applyCfgSettings(s) {
        if (!s) return;
        if (s.levels) {
          ['equilibrado', 'alta-frecuencia', 'precision'].forEach(function (key) {
            if (s.levels[key]) Object.assign(cfgLevelState[key], s.levels[key]);
          });
        }
        if (s.activeLevel && cfgLevelState[s.activeLevel]) {
          activeCfgLevel = s.activeLevel;
        }
        loadLevelIntoDrawer(activeCfgLevel);
        updateLevelCardsUI(false);
        if (cfgDefaultQuality && s.defaultQuality) cfgDefaultQuality.value = s.defaultQuality;
        setCfgQualitySelect(document.getElementById('input-quality'), s.defaultQuality);
        setCfgQualitySelect(document.getElementById('live-output-quality'), s.defaultQuality);
        if (cfgDefaultMin && s.defaultMin != null) cfgDefaultMin.value = String(s.defaultMin);
        if (cfgDefaultMax && s.defaultMax != null) cfgDefaultMax.value = String(s.defaultMax);
        const minInput = document.getElementById('input-min-duration');
        const maxInput = document.getElementById('input-max-duration');
        if (minInput && s.defaultMin != null) minInput.value = String(s.defaultMin);
        if (maxInput && s.defaultMax != null) maxInput.value = String(s.defaultMax);
        const connectedList = (Array.isArray(s.connectedPlatforms) ? s.connectedPlatforms : []).map(function (p) { return p === 'Facebook' ? 'Facebook Reels' : p; });
        cfgConnectBtns.forEach(function (btn) {
          const platform = btn.dataset.cfgPlatform;
          const isConn = connectedList.indexOf(platform) !== -1;
          setCfgConnected(btn, isConn);
          const pubPlatform = platform === 'Facebook' ? 'Facebook Reels' : platform;
          const pubBtn = document.querySelector('.pub-platform-btn[data-platform="' + pubPlatform + '"]');
          if (pubBtn && pubBtn.getAttribute('aria-pressed') !== String(isConn) && typeof setPlatformPressed === 'function') {
            setPlatformPressed(pubBtn, isConn);
          }
        });
        const signalList = Array.isArray(s.signals) ? s.signals : [];
        document.querySelectorAll('.cfg-signal-checkbox').forEach(function (c) {
          c.checked = signalList.indexOf(c.value) !== -1;
        });
        setCfgToggle(cfgAutoSubsSwitch, cfgAutoSubsThumb, s.autoSubs !== false);
        setCfgToggle(cfgNotifSwitch, cfgNotifThumb, s.notifications !== false);
      }

      async function saveCfgSettings(partial) {
        const payload = Object.assign(collectCfgSettings(), partial || {});
        const res = await fetch('/api/app-settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || 'No se pudo guardar la configuración');
        if (data.settings) applyCfgSettings(data.settings);
        return data.settings;
      }

      async function loadCfgSettings() {
        try {
          const res = await fetch('/api/app-settings');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          applyCfgSettings(data.settings || {});
          await loadSocialConnections();
        } catch (e) {}
      }

      async function loadSocialConnections() {
        if (!cfgConnectBtns || cfgConnectBtns.length === 0) return;
        try {
          const res = await fetch('/api/social/connections');
          if (!res.ok) return;
          const data = await res.json().catch(function () { return {}; });
          const connected = (Array.isArray(data.connections) ? data.connections : []).map(function (c) { return c.platform; });

          // Cargar qué plataformas tienen credenciales configuradas en el servidor
          const statusRes = await fetch('/api/social/status');
          if (statusRes.ok) {
            const statusData = await statusRes.json().catch(function () { return {}; });
            socialConfigured = statusData.configured || {};
          }

          cfgConnectBtns.forEach(function (btn) {
            const platform = btn.dataset.cfgPlatform;
            const isConn = connected.indexOf(platform) !== -1;
            setCfgConnected(btn, isConn);
            const pubPlatform = platform === 'Facebook' ? 'Facebook Reels' : platform;
            const pubBtn = document.querySelector('.pub-platform-btn[data-platform="' + pubPlatform + '"]');
            if (pubBtn && pubBtn.getAttribute('aria-pressed') !== String(isConn) && typeof setPlatformPressed === 'function') {
              setPlatformPressed(pubBtn, isConn);
            }
          });

          // Sincronizar connected_platforms en app_settings con las conexiones reales
          try {
            await saveCfgSettings({ connectedPlatforms: connected });
          } catch (e) {}
        } catch (e) {}
      }

      if (btnCfgSave) {
        btnCfgSave.addEventListener('click', async function () {
          btnCfgSave.disabled = true;
          try {
            await saveCfgSettings();
            showCfgStatus('Configuración guardada', false);
          } catch (e) {
            showCfgStatus((e && e.message ? e.message : 'No se pudo guardar la configuración'), true);
          } finally {
            btnCfgSave.disabled = false;
          }
        });
      }

      loadCfgSettings();
      // Perfil: cuenta, correo, cambio de contraseña y método de pago
      const perfilName = document.getElementById('perfil-name');
      const perfilEmail = document.getElementById('perfil-email');
      const btnPerfilSaveAccount = document.getElementById('btn-perfil-save-account');
      const perfilAccountStatus = document.getElementById('perfil-account-status');

      function showPerfilStatus(el, msg, isError) {
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant', 'text-light-success', 'dark:text-dark-success', 'text-light-error', 'dark:text-dark-error');
        if (isError) {
          el.classList.add('text-light-error', 'dark:text-dark-error');
        } else {
          el.classList.add('text-light-success', 'dark:text-dark-success');
        }
        setTimeout(function () {
          if (el.textContent === msg) el.textContent = '';
        }, 3000);
      }

      if (btnPerfilSaveAccount) {
        btnPerfilSaveAccount.addEventListener('click', async function () {
          const nameVal = perfilName ? perfilName.value.trim() : '';
          const emailVal = perfilEmail ? perfilEmail.value.trim() : '';
          if (!nameVal || !emailVal || !emailVal.includes('@')) {
            showPerfilStatus(perfilAccountStatus, 'Ingresa un nombre y correo válido', true);
            return;
          }
          try {
            const res = await fetch('/api/me', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ displayName: nameVal, email: emailVal }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              showPerfilStatus(perfilAccountStatus, data.error || 'No se pudo guardar', true);
              return;
            }
            showPerfilStatus(perfilAccountStatus, data.emailChangeNote || 'Datos de cuenta actualizados', false);
          } catch (e) {
            showPerfilStatus(perfilAccountStatus, 'No se pudo conectar con el servidor', true);
          }
        });
      }

      const perfilPassCurrent = document.getElementById('perfil-pass-current');
      const perfilPassNew = document.getElementById('perfil-pass-new');
      const perfilPassConfirm = document.getElementById('perfil-pass-confirm');
      const btnPerfilSavePass = document.getElementById('btn-perfil-save-pass');
      const perfilPassStatus = document.getElementById('perfil-pass-status');

      if (btnPerfilSavePass) {
        btnPerfilSavePass.addEventListener('click', async function () {
          const cur = perfilPassCurrent ? perfilPassCurrent.value : '';
          const nw = perfilPassNew ? perfilPassNew.value : '';
          const conf = perfilPassConfirm ? perfilPassConfirm.value : '';
          if (!cur || !nw || !conf) {
            showPerfilStatus(perfilPassStatus, 'Completa todos los campos', true);
            return;
          }
          if (nw.length < 6) {
            showPerfilStatus(perfilPassStatus, 'La nueva contraseña debe tener al menos 6 caracteres', true);
            return;
          }
          if (nw !== conf) {
            showPerfilStatus(perfilPassStatus, 'Las contraseñas no coinciden', true);
            return;
          }
          try {
            const res = await fetch('/api/me/password', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ currentPassword: cur, newPassword: nw }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              showPerfilStatus(perfilPassStatus, data.error || 'No se pudo actualizar', true);
              return;
            }
            if (perfilPassCurrent) perfilPassCurrent.value = '';
            if (perfilPassNew) perfilPassNew.value = '';
            if (perfilPassConfirm) perfilPassConfirm.value = '';
            showPerfilStatus(perfilPassStatus, 'Contraseña actualizada', false);
          } catch (e) {
            showPerfilStatus(perfilPassStatus, 'No se pudo conectar con el servidor', true);
          }
        });
      }

      const btnPerfilTogglePay = document.getElementById('btn-perfil-toggle-pay');
      const btnPerfilCancelPay = document.getElementById('btn-perfil-cancel-pay');
      const btnPerfilSavePay = document.getElementById('btn-perfil-save-pay');
      const perfilPayEditor = document.getElementById('perfil-pay-editor');
      const perfilPayTypeCard = document.getElementById('perfil-pay-type-card');
      const perfilPayTypePaypal = document.getElementById('perfil-pay-type-paypal');
      const perfilPayCardFields = document.getElementById('perfil-pay-card-fields');
      const perfilPayPaypalFields = document.getElementById('perfil-pay-paypal-fields');
      const perfilPayHolder = document.getElementById('perfil-pay-holder');
      const perfilPayNumber = document.getElementById('perfil-pay-number');
      const perfilPayExp = document.getElementById('perfil-pay-exp');
      const perfilPayCvc = document.getElementById('perfil-pay-cvc');
      const perfilPayPaypalEmail = document.getElementById('perfil-pay-paypal-email');
      const perfilPaySummaryTitle = document.getElementById('perfil-pay-summary-title');
      const perfilPaySummarySub = document.getElementById('perfil-pay-summary-sub');
      const perfilPayIcon = document.getElementById('perfil-pay-icon');
      const perfilPayStatus = document.getElementById('perfil-pay-status');
      let perfilPayMode = 'card';

      function applyPerfilPreload(data) {
        if (!data) return;
        if (data.profile && data.profile.display_name && perfilName) {
          perfilName.value = data.profile.display_name;
        }
        const em = data.email || (data.profile && data.profile.email);
        if (em && perfilEmail) perfilEmail.value = em;
        const badge = document.getElementById('perfil-pay-badge');
        if (data.profile && data.profile.payment_method_type === 'paypal' && data.profile.paypal_email) {
          if (perfilPayPaypalEmail) perfilPayPaypalEmail.value = data.profile.paypal_email;
          if (perfilPaySummaryTitle) perfilPaySummaryTitle.textContent = 'PayPal';
          if (perfilPaySummarySub) perfilPaySummarySub.textContent = data.profile.paypal_email;
          if (perfilPayIcon) perfilPayIcon.textContent = 'account_balance_wallet';
          if (badge) badge.textContent = 'Activo';
        } else {
          if (perfilPaySummaryTitle) perfilPaySummaryTitle.textContent = 'Sin método de pago';
          if (perfilPaySummarySub) perfilPaySummarySub.textContent = 'Agrega PayPal para pagar tu suscripción';
          if (perfilPayIcon) perfilPayIcon.textContent = 'account_balance_wallet';
          if (badge) badge.textContent = 'Sin método';
        }
      }
      window.__kiuApplyPerfilPreload = applyPerfilPreload;

      function setPayMode(mode) {
        perfilPayMode = mode;
        const isCard = mode === 'card';
        if (perfilPayCardFields) perfilPayCardFields.hidden = !isCard;
        if (perfilPayPaypalFields) perfilPayPaypalFields.hidden = isCard;
        if (perfilPayTypeCard) {
          perfilPayTypeCard.setAttribute('aria-pressed', String(isCard));
          perfilPayTypeCard.className = isCard
            ? 'px-gutter-sm py-gutter-xs rounded border border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-sm transition-colors duration-state-change'
            : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm transition-colors duration-state-change';
        }
        if (perfilPayTypePaypal) {
          perfilPayTypePaypal.setAttribute('aria-pressed', String(!isCard));
          perfilPayTypePaypal.className = !isCard
            ? 'px-gutter-sm py-gutter-xs rounded border border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-sm transition-colors duration-state-change'
            : 'px-gutter-sm py-gutter-xs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm transition-colors duration-state-change';
        }
      }

      if (perfilPayTypeCard) perfilPayTypeCard.addEventListener('click', function () { setPayMode('card'); });
      if (perfilPayTypePaypal) perfilPayTypePaypal.addEventListener('click', function () { setPayMode('paypal'); });

      if (btnPerfilTogglePay && perfilPayEditor) {
        btnPerfilTogglePay.addEventListener('click', function () {
          perfilPayEditor.hidden = !perfilPayEditor.hidden;
        });
      }
      if (btnPerfilCancelPay && perfilPayEditor) {
        btnPerfilCancelPay.addEventListener('click', function () {
          perfilPayEditor.hidden = true;
        });
      }

      if (btnPerfilSavePay) {
        btnPerfilSavePay.addEventListener('click', async function () {
          if (perfilPayMode === 'card') {
            showPerfilStatus(perfilPayStatus, 'Por seguridad no guardamos datos de tarjeta. Usa PayPal.', true);
            return;
          }
          const ppEmail = perfilPayPaypalEmail ? perfilPayPaypalEmail.value.trim() : '';
          if (!ppEmail || !ppEmail.includes('@')) {
            showPerfilStatus(perfilPayStatus, 'Ingresa un correo de PayPal válido', true);
            return;
          }
          try {
            const res = await fetch('/api/me/payment-method', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ type: 'paypal', paypalEmail: ppEmail }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              showPerfilStatus(perfilPayStatus, data.error || 'No se pudo guardar el método de pago', true);
              return;
            }
            if (perfilPayIcon) perfilPayIcon.textContent = 'account_balance_wallet';
            if (perfilPaySummaryTitle) perfilPaySummaryTitle.textContent = 'PayPal';
            if (perfilPaySummarySub) perfilPaySummarySub.textContent = ppEmail;
            const payBadge = document.getElementById('perfil-pay-badge');
            if (payBadge) payBadge.textContent = 'Activo';
            if (perfilPayEditor) perfilPayEditor.hidden = true;
            showPerfilStatus(perfilPayStatus, 'Método de pago actualizado', false);
          } catch (e) {
            showPerfilStatus(perfilPayStatus, 'No se pudo conectar con el servidor', true);
          }
        });
      }
      // Plan y suscripción: Kiu y Kiu Pro, ciclos Mensual/Anual, modal de solicitud y cambio automático al fin de ciclo
       let currentPlan = 'kiu'; // 'kiu' | 'kiu_pro'
      let currentPlanCycle = 'mensual'; // 'mensual' | 'anual'
      let kiuCardCycle = 'mensual';
      let kiuProCardCycle = 'mensual';
      let modalTargetPlan = 'kiu_pro';
      let modalCycle = 'mensual';
      let scheduledPlanChange = null; // { targetPlan, cycle, effectiveAt }
      let planesIsAdmin = false;

      const planesCurrentLabel = document.getElementById('planes-current-label');
      const planesCurrentPill = document.getElementById('planes-current-pill');
      const planesAdminNote = document.getElementById('planes-admin-note');
      const planesCardsSection = document.getElementById('planes-cards-section');
      const planesScheduledBanner = document.getElementById('planes-scheduled-banner');
      const planesScheduledTitle = document.getElementById('planes-scheduled-title');
      const planesScheduledDesc = document.getElementById('planes-scheduled-desc');
      const btnPlanesCancelScheduled = document.getElementById('btn-planes-cancel-scheduled');

      const planCardKiu = document.getElementById('plan-card-kiu');
      const planCardKiuPro = document.getElementById('plan-card-kiu-pro');
      const planBadgeKiu = document.getElementById('plan-badge-kiu');
      const planBadgeKiuPro = document.getElementById('plan-badge-kiu-pro');
      const planPriceKiu = document.getElementById('plan-price-kiu');
      const planPeriodKiu = document.getElementById('plan-period-kiu');
      const planPriceKiuPro = document.getElementById('plan-price-kiu-pro');
      const planPeriodKiuPro = document.getElementById('plan-period-kiu-pro');
      const btnPlanKiu = document.getElementById('btn-plan-kiu');
      const btnPlanKiuPro = document.getElementById('btn-plan-kiu-pro');

      const planCycleKiuSwitch = document.getElementById('plan-cycle-kiu-switch');
      const planCycleKiuThumb = document.getElementById('plan-cycle-kiu-thumb');
      const planCycleKiuProSwitch = document.getElementById('plan-cycle-kiu-pro-switch');
      const planCycleKiuProThumb = document.getElementById('plan-cycle-kiu-pro-thumb');

      const planChangeModal = document.getElementById('plan-change-modal');
      const planModalTitle = document.getElementById('plan-modal-title');
      const planModalSummary = document.getElementById('plan-modal-summary');
      const planModalNewPrice = document.getElementById('plan-modal-new-price');
      const planModalCycleMonthly = document.getElementById('plan-modal-cycle-monthly');
      const planModalCycleAnnual = document.getElementById('plan-modal-cycle-annual');
      const planModalPayment = document.getElementById('plan-modal-payment');
      const btnPlanModalClose = document.getElementById('btn-plan-modal-close');
      const btnPlanModalCancel = document.getElementById('btn-plan-modal-cancel');
      const btnPlanModalSubmit = document.getElementById('btn-plan-modal-submit');
      const btnPlanModalEditPay = document.getElementById('btn-plan-modal-edit-pay');
      const planModalConfirmCheck = document.getElementById('plan-modal-confirm-check');
      const planModalStatus = document.getElementById('plan-modal-status');

       function formatPlanPrice(plan, cycle) {
         if (plan === 'kiu') {
           return cycle === 'anual' ? { main: '$75.60', period: '/año (equiv. $6.30/mes)' } : { main: '$7', period: '/mes' };
         }
         return cycle === 'anual' ? { main: '$216', period: '/año (equiv. $18/mes)' } : { main: '$20', period: '/mes' };
       }

      function renderPlansUI() {
         const kiuP = formatPlanPrice('kiu', kiuCardCycle);
         const kiuProP = formatPlanPrice('kiu_pro', kiuProCardCycle);
         if (planPriceKiu) planPriceKiu.textContent = kiuP.main;
         if (planPeriodKiu) planPeriodKiu.textContent = kiuP.period;
         if (planPriceKiuPro) planPriceKiuPro.textContent = kiuProP.main;
         if (planPeriodKiuPro) planPeriodKiuPro.textContent = kiuProP.period;

         const isKiu = currentPlan === 'kiu';
         if (planBadgeKiu) planBadgeKiu.hidden = !isKiu;
         if (planBadgeKiuPro) planBadgeKiuPro.hidden = isKiu;

         if (planCardKiu && planCardKiuPro) {
           if (isKiu) {
            planCardKiu.classList.add('border-light-primary', 'dark:border-dark-primary');
            planCardKiu.classList.remove('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60');
            planCardKiuPro.classList.remove('border-light-primary', 'dark:border-dark-primary');
            planCardKiuPro.classList.add('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60');
          } else {
            planCardKiuPro.classList.add('border-light-primary', 'dark:border-dark-primary');
            planCardKiuPro.classList.remove('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60');
            planCardKiu.classList.remove('border-light-primary', 'dark:border-dark-primary');
            planCardKiu.classList.add('border-light-outline-variant/60', 'dark:border-dark-outline-variant/60');
          }
        }

        if (btnPlanKiu && btnPlanKiuPro) {
           if (isKiu) {
            btnPlanKiu.textContent = 'Subir de nivel';
            btnPlanKiu.className = 'w-full py-gutter-sm px-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change';
            btnPlanKiuPro.textContent = 'Solicitar Kiu Pro';
            btnPlanKiuPro.className = 'w-full py-gutter-sm px-gutter-md rounded border border-light-primary/60 dark:border-dark-primary/60 bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-lg hover:bg-light-primary/20 dark:hover:bg-dark-primary/20 transition-colors duration-state-change';
          } else {
            btnPlanKiuPro.textContent = 'Cambiar plan';
            btnPlanKiuPro.className = 'w-full py-gutter-sm px-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change';
            btnPlanKiu.textContent = 'Cambiar a KIU Pro';
            btnPlanKiu.className = 'w-full py-gutter-sm px-gutter-md rounded border border-light-primary/60 dark:border-dark-primary/60 bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-lg hover:bg-light-primary/20 dark:hover:bg-dark-primary/20 transition-colors duration-state-change';
          }
        }

        if (planesCurrentLabel) {
          const activePrice = formatPlanPrice(currentPlan, currentPlanCycle);
           const planName = isKiu ? 'Kiu' : 'Kiu Pro';
          planesCurrentLabel.textContent = planName + ' · ' + activePrice.main + activePrice.period;
        }

        if (planesCurrentLabel) planesCurrentLabel.hidden = planesIsAdmin;
        if (planesCurrentPill) planesCurrentPill.hidden = planesIsAdmin;
        if (planesAdminNote) planesAdminNote.hidden = !planesIsAdmin;
        if (planesCardsSection) planesCardsSection.hidden = planesIsAdmin;

        if (planesScheduledBanner) {
          if (scheduledPlanChange && !planesIsAdmin) {
            planesScheduledBanner.hidden = false;
            const targetName = scheduledPlanChange.targetPlan === 'kiu_pro' ? 'Kiu Pro' : 'Kiu';
            const targetPrice = formatPlanPrice(scheduledPlanChange.targetPlan, scheduledPlanChange.cycle);
            if (planesScheduledTitle) planesScheduledTitle.textContent = 'Cambio automático programado a ' + targetName;
            if (planesScheduledDesc) {
              let fechaTxt = '';
              if (scheduledPlanChange.effectiveAt) {
                const f = new Date(scheduledPlanChange.effectiveAt);
                if (!isNaN(f.getTime())) {
                  fechaTxt = f.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
                }
              }
              planesScheduledDesc.textContent = fechaTxt
                ? 'Se aplicará automáticamente el ' + fechaTxt + ': se activará ' + targetName + ' y el cobro pasará a ' + targetPrice.main + targetPrice.period + '.'
                : 'Al cumplirse tu plazo de pago actual se activará ' + targetName + ' y el cobro pasará a ' + targetPrice.main + targetPrice.period + '.';
            }
          } else {
            planesScheduledBanner.hidden = true;
          }
        }
      }

      function syncPlanSwitchUI(btn, thumb, cycle) {
        if (!btn || !thumb) return;
        const isAnnual = cycle === 'anual';
        btn.setAttribute('aria-checked', String(isAnnual));
        if (isAnnual) {
          btn.classList.remove('bg-light-outline', 'dark:bg-dark-outline');
          btn.classList.add('bg-light-primary', 'dark:bg-dark-primary');
          thumb.classList.add('translate-x-5');thumb.classList.remove('translate-x-1');
        } else {
          btn.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
          btn.classList.add('bg-light-outline', 'dark:bg-dark-outline');
          thumb.classList.remove('translate-x-5');thumb.classList.add('translate-x-1');
        }
      }

      function applyPlanesPreload(data) {
        if (!data || !data.entitlement) return;
        const ent = data.entitlement;
        window.__kiuIsOwner = !!ent.owner;
      var planesSuperFooter = document.getElementById('superadmin-sidebar-footer');
      if (planesSuperFooter) planesSuperFooter.hidden = false;
        planesIsAdmin = !!(ent.superadmin || ent.admin);
         if (ent.plan === 'kiu' || ent.plan === 'kiu_pro') {
          currentPlan = ent.plan;
          window.__kiuCurrentPlan = ent.plan;
        }
        currentPlanCycle = ent.billing === 'annual' ? 'anual' : 'mensual';
        kiuCardCycle = currentPlanCycle;
        kiuProCardCycle = currentPlanCycle;
        syncPlanSwitchUI(planCycleKiuSwitch, planCycleKiuThumb, kiuCardCycle);
        syncPlanSwitchUI(planCycleKiuProSwitch, planCycleKiuProThumb, kiuProCardCycle);
        if (ent.pendingPlan) {
          scheduledPlanChange = {
            targetPlan: ent.pendingPlan,
            cycle: ent.pendingBilling === 'annual' ? 'anual' : 'mensual',
            effectiveAt: ent.pendingEffectiveAt || null,
          };
        } else {
          scheduledPlanChange = null;
        }
        if (ent.plan && typeof activePlan !== 'undefined' && activePlan !== ent.plan) {
          activePlan = ent.plan;
          if (typeof syncPlanViewOptions === 'function') syncPlanViewOptions();
          if (typeof syncClipsFolderSelect === 'function') syncClipsFolderSelect();
        }
        renderPlansUI();
      }
      window.__kiuApplyPlanesPreload = applyPlanesPreload;

      function bindPlanCycleSwitch(btn, thumb, onToggle) {
        if (!btn || !thumb) return;
        btn.addEventListener('click', function () {
          const isAnnual = btn.getAttribute('aria-checked') !== 'true';
          btn.setAttribute('aria-checked', String(isAnnual));
          if (isAnnual) {
            btn.classList.remove('bg-light-outline', 'dark:bg-dark-outline');
            btn.classList.add('bg-light-primary', 'dark:bg-dark-primary');
            thumb.classList.add('translate-x-5');thumb.classList.remove('translate-x-1');
          } else {
            btn.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
            btn.classList.add('bg-light-outline', 'dark:bg-dark-outline');
            thumb.classList.remove('translate-x-5');thumb.classList.add('translate-x-1');
          }
          onToggle(isAnnual ? 'anual' : 'mensual');
          renderPlansUI();
        });
      }

      bindPlanCycleSwitch(planCycleKiuSwitch, planCycleKiuThumb, function (c) { kiuCardCycle = c; });
      bindPlanCycleSwitch(planCycleKiuProSwitch, planCycleKiuProThumb, function (c) { kiuProCardCycle = c; });

      function updatePlanModalUI() {
        const fromName = currentPlan === 'pro' ? 'Kiu' : 'Kiu Pro';
         const toName = modalTargetPlan === 'kiu_pro' ? 'Kiu Pro' : 'Kiu';
        const priceObj = formatPlanPrice(modalTargetPlan, modalCycle);
        if (planModalTitle) {
           planModalTitle.textContent = modalTargetPlan === 'kiu_pro'
             ? 'Solicitar actualización a Kiu Pro'
             : 'Solicitar cambio a Kiu';
        }
        if (planModalSummary) planModalSummary.textContent = fromName + ' → ' + toName;
        if (planModalNewPrice) planModalNewPrice.textContent = priceObj.main + priceObj.period;
        if (planModalPayment) {
          const payTitleTxt = perfilPaySummaryTitle ? perfilPaySummaryTitle.textContent : '';
          const paySubTxt = perfilPaySummarySub ? perfilPaySummarySub.textContent : '';
          planModalPayment.textContent = payTitleTxt === 'PayPal' && paySubTxt
            ? 'PayPal · ' + paySubTxt
            : 'Sin método de pago';
        }
        const isMonthly = modalCycle === 'mensual';
        if (planModalCycleMonthly) {
          planModalCycleMonthly.setAttribute('aria-pressed', String(isMonthly));
          planModalCycleMonthly.className = isMonthly
            ? 'py-gutter-xs px-gutter-sm rounded border border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-sm'
            : 'py-gutter-xs px-gutter-sm rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm';
        }
        if (planModalCycleAnnual) {
          planModalCycleAnnual.setAttribute('aria-pressed', String(!isMonthly));
          planModalCycleAnnual.className = !isMonthly
            ? 'py-gutter-xs px-gutter-sm rounded border border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary font-label text-label-sm'
            : 'py-gutter-xs px-gutter-sm rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/60 dark:bg-dark-surface-container/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm';
        }
      }

      function openPlanChangeModal(targetPlan, preferredCycle) {
        if (planesIsAdmin) return;
        modalTargetPlan = targetPlan;
         modalCycle = preferredCycle || (targetPlan === 'kiu_pro' ? kiuProCardCycle : kiuCardCycle);
        if (planModalStatus) planModalStatus.textContent = '';
        updatePlanModalUI();
        if (planChangeModal) planChangeModal.hidden = false;
      }

      function closePlanChangeModal() {
        if (planChangeModal) planChangeModal.hidden = true;
      }

       if (btnPlanKiu) {
         btnPlanKiu.addEventListener('click', function () {
           if (currentPlan === 'kiu') {
             openPlanChangeModal('kiu_pro', kiuProCardCycle);
           } else {
             openPlanChangeModal('kiu', kiuCardCycle);
           }
         });
       }

       if (btnPlanKiuPro) {
         btnPlanKiuPro.addEventListener('click', function () {
           if (currentPlan === 'kiu') {
             openPlanChangeModal('kiu_pro', kiuProCardCycle);
           } else {
             openPlanChangeModal('kiu', kiuCardCycle);
           }
         });
       }

      if (planModalCycleMonthly) {
        planModalCycleMonthly.addEventListener('click', function () {
          modalCycle = 'mensual';
          updatePlanModalUI();
        });
      }
      if (planModalCycleAnnual) {
        planModalCycleAnnual.addEventListener('click', function () {
          modalCycle = 'anual';
          updatePlanModalUI();
        });
      }
      if (btnPlanModalClose) btnPlanModalClose.addEventListener('click', closePlanChangeModal);
      if (btnPlanModalCancel) btnPlanModalCancel.addEventListener('click', closePlanChangeModal);
      if (btnPlanModalEditPay) btnPlanModalEditPay.addEventListener('click', closePlanChangeModal);

      if (btnPlanModalSubmit) {
        btnPlanModalSubmit.addEventListener('click', async function () {
          if (planModalConfirmCheck && !planModalConfirmCheck.checked) return;
          if (planModalStatus) planModalStatus.textContent = '';
          btnPlanModalSubmit.disabled = true;
          try {
            const meRes = await fetch('/api/me');
            const me = await meRes.json().catch(function () { return null; });
            const ent = me && me.entitlement;
            const activeSubscription = !!(ent && ent.entitled && ent.status === 'active');

            if (activeSubscription) {
              const res = await fetch('/api/me/plan-change', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ plan: modalTargetPlan, billing: modalCycle }),
              });
              const data = await res.json().catch(function () { return {}; });
              if (!res.ok) {
                if (planModalStatus) planModalStatus.textContent = data.error || 'No se pudo guardar el cambio';
                return;
              }
              scheduledPlanChange = {
                targetPlan: data.pendingPlan || modalTargetPlan,
                cycle: (data.pendingBilling || modalCycle) === 'annual' ? 'anual' : (data.pendingBilling === 'monthly' ? 'mensual' : modalCycle),
                effectiveAt: data.pendingEffectiveAt || null,
              };
              closePlanChangeModal();
              renderPlansUI();
              return;
            }

            if (planModalStatus) planModalStatus.textContent = 'Redirigiendo a PayPal...';
            const checkout = await fetch('/api/paypal/create-subscription', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({
                plan: modalTargetPlan,
                billing: modalCycle === 'anual' ? 'annual' : 'monthly',
              }),
            });
            const data = await checkout.json().catch(function () { return {}; });
            if (!checkout.ok || !data.approveUrl) {
              if (planModalStatus) planModalStatus.textContent = data.error || 'No se pudo iniciar la suscripción';
              return;
            }
            window.location.href = data.approveUrl;
          } catch (e) {
            if (planModalStatus) planModalStatus.textContent = 'No se pudo conectar con el servidor';
          } finally {
            btnPlanModalSubmit.disabled = false;
          }
        });
      }

      if (btnPlanesCancelScheduled) {
        btnPlanesCancelScheduled.addEventListener('click', async function () {
          const prev = scheduledPlanChange;
          scheduledPlanChange = null;
          renderPlansUI();
          try {
            const res = await fetch('/api/me/plan-change', { method: 'DELETE', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            if (!res.ok) throw new Error('cancel failed');
          } catch (e) {
            scheduledPlanChange = prev;
            renderPlansUI();
            if (planesScheduledDesc) planesScheduledDesc.textContent = 'No se pudo cancelar el cambio. Inténtalo de nuevo.';
          }
        });
      }

      renderPlansUI();
      // Gana con KIU: referidos 10% mensual, compartir por cualquier vía, método de cobro y retiro >= $100 USD
      let ganaBalance = 0;
      let ganaMembershipActive = false;
      let ganaActiveRefs = 0;
      let ganaPayoutMethod = 'PayPal';
      let ganaPayoutAccount = '';

      const ganaRefLink = document.getElementById('gana-ref-link');
      const btnGanaCopy = document.getElementById('btn-gana-copy');
      const ganaShareBtns = document.querySelectorAll('.gana-share-btn');
      const ganaShareStatus = document.getElementById('gana-share-status');
      const ganaMembershipPill = document.getElementById('gana-membership-pill');
      const ganaMembershipText = document.getElementById('gana-membership-text');
      const ganaBalanceAmount = document.getElementById('gana-balance-amount');
      const ganaThresholdLabel = document.getElementById('gana-threshold-label');
      const ganaProgressBar = document.getElementById('gana-progress-bar');
      const ganaWithdrawHint = document.getElementById('gana-withdraw-hint');
      const btnGanaWithdraw = document.getElementById('btn-gana-withdraw');
      const ganaWithdrawStatus = document.getElementById('gana-withdraw-status');
      const ganaPayoutMethodSelect = document.getElementById('gana-payout-method');
      const ganaPayoutAccountLabel = document.getElementById('gana-payout-account-label');
      const ganaPayoutAccountInput = document.getElementById('gana-payout-account');
      const btnGanaSavePayout = document.getElementById('btn-gana-save-payout');
      const ganaPayoutStatus = document.getElementById('gana-payout-status');
      const ganaRefCount = document.getElementById('gana-ref-count');

      function renderGanaUI() {
        const pct = Math.min(100, Math.round((ganaBalance / 100) * 100));
        if (ganaBalanceAmount) ganaBalanceAmount.textContent = '$' + ganaBalance.toFixed(2);
        if (ganaThresholdLabel) ganaThresholdLabel.textContent = '$' + ganaBalance.toFixed(2) + ' / $100.00';
        if (ganaProgressBar) ganaProgressBar.style.width = pct + '%';

        if (ganaMembershipPill && ganaMembershipText) {
          if (ganaMembershipActive) {
            ganaMembershipPill.className = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-success/60 dark:border-dark-success/60 bg-light-success/10 dark:bg-dark-success/10 text-light-success dark:text-dark-success';
            ganaMembershipText.textContent = 'Tu membresía está activa · Recibes 10% mensual';
          } else {
            ganaMembershipPill.className = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-error/60 dark:border-dark-error/60 bg-light-error/10 dark:bg-dark-error/10 text-light-error dark:text-dark-error';
            ganaMembershipText.textContent = 'Membresía inactiva · No recibes 10% hasta reactivar';
          }
        }

        if (ganaRefCount) {
          ganaRefCount.textContent = ganaActiveRefs + (ganaActiveRefs === 1 ? ' referido activo' : ' referidos activos');
        }

        const canWithdraw = ganaMembershipActive && ganaBalance >= 100 && !!ganaPayoutAccount;
        if (btnGanaWithdraw) {
          btnGanaWithdraw.disabled = !canWithdraw;
          if (canWithdraw) {
            btnGanaWithdraw.textContent = 'Retirar $' + ganaBalance.toFixed(2) + ' (Checkout)';
            btnGanaWithdraw.className = 'w-full py-gutter-sm px-gutter-md rounded bg-light-success dark:bg-dark-success text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-all duration-state-change cursor-pointer';
          } else {
            btnGanaWithdraw.textContent = !ganaMembershipActive ? 'Membresía inactiva (reactiva para cobrar)' : 'Retirar ganancias (mín. $100)';
            btnGanaWithdraw.className = 'w-full py-gutter-sm px-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-lg cursor-not-allowed opacity-60 transition-all duration-state-change';
          }
        }

        if (ganaWithdrawHint) {
          if (!ganaMembershipActive) {
            ganaWithdrawHint.textContent = 'Tu membresía está sin pago: mientras siga inactiva no acumulas el 10% mensual.';
          } else if (ganaBalance < 100) {
            const diff = Math.max(0, 100 - ganaBalance).toFixed(2);
            ganaWithdrawHint.textContent = 'Te faltan $' + diff + ' USD para habilitar el retiro (mínimo $100.00 USD).';
          } else if (!ganaPayoutAccount) {
            ganaWithdrawHint.textContent = 'Saldo listo: guarda tu método de cobro para poder retirar.';
          } else {
            ganaWithdrawHint.textContent = 'Saldo listo para checkout hacia ' + ganaPayoutMethod + ' (' + ganaPayoutAccount + ').';
          }
        }
      }

      function applyGanaPreload(data) {
        if (!data || typeof data.available !== 'number') return;
        ganaBalance = data.available;
        ganaMembershipActive = !!data.membershipActive;
        ganaActiveRefs = Number(data.activeReferrals) || 0;
        if (data.code && ganaRefLink) {
          ganaRefLink.value = window.location.origin + '/r/' + data.code;
        }
        if (data.payoutMethod && ganaPayoutMethodSelect) {
          ganaPayoutMethodSelect.value = data.payoutMethod;
          ganaPayoutMethodSelect.dispatchEvent(new Event('change'));
        }
        ganaPayoutMethod = data.payoutMethod || (ganaPayoutMethodSelect ? ganaPayoutMethodSelect.value : 'PayPal');
        if (data.payoutAccount && ganaPayoutAccountInput) {
          ganaPayoutAccountInput.value = data.payoutAccount;
        }
        ganaPayoutAccount = data.payoutAccount || '';
        renderGanaUI();
      }
      window.__kiuApplyGanaPreload = applyGanaPreload;

      function loadGanaData() {
        fetch('/api/me/referral')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) { if (data) applyGanaPreload(data); })
          .catch(function () {});
      }

      function setShareMsg(msg) {
        if (!ganaShareStatus) return;
        ganaShareStatus.textContent = msg;
        setTimeout(function () {
          if (ganaShareStatus.textContent === msg) ganaShareStatus.textContent = '';
        }, 3000);
      }

      if (btnGanaCopy && ganaRefLink) {
        btnGanaCopy.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(ganaRefLink.value).catch(function () {});
          }
          setShareMsg('Enlace copiado al portapapeles');
        });
      }

      ganaShareBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const via = btn.dataset.ganaShare;
          const url = ganaRefLink ? ganaRefLink.value : 'https://kiuclip.com/r/productor-kiu';
          const text = 'Convierte tus directos y videos en clips virales con KIU CLIP: ' + url;
          if (via === 'whatsapp') {
            window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
            setShareMsg('Abriendo WhatsApp para compartir tu enlace');
          } else if (via === 'telegram') {
            window.open('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent('Únete a KIU CLIP'), '_blank', 'noopener');
            setShareMsg('Abriendo Telegram para compartir tu enlace');
          } else if (via === 'facebook') {
            window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener');
            setShareMsg('Abriendo Facebook para compartir tu enlace');
          } else if (via === 'instagram') {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(url).catch(function () {});
            }
            setShareMsg('Enlace copiado para pegar en tu bio, historia o DM de Instagram');
          } else {
            if (navigator.share) {
              navigator.share({ title: 'KIU CLIP', text: text, url: url }).catch(function () {});
            } else if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(url).catch(function () {});
            }
            setShareMsg('Enlace listo para compartir por tu vía preferida');
          }
        });
      });

      if (ganaPayoutMethodSelect) {
        ganaPayoutMethodSelect.addEventListener('change', function () {
          const v = ganaPayoutMethodSelect.value;
          if (ganaPayoutAccountLabel) {
            ganaPayoutAccountLabel.textContent = v === 'PayPal' ? 'Correo de PayPal' : (v === 'Transferencia bancaria' ? 'Cuenta bancaria / CLABE / IBAN' : 'Dirección de Wallet USDT (TRC20/ERC20)');
          }
          if (ganaPayoutAccountInput) {
            ganaPayoutAccountInput.placeholder = v === 'PayPal' ? 'correo@ejemplo.com' : (v === 'Transferencia bancaria' ? 'Ej. ES91 2100 0418 4502...' : 'Dirección de wallet');
          }
        });
      }

      if (btnGanaSavePayout) {
        btnGanaSavePayout.addEventListener('click', async function () {
          const val = ganaPayoutAccountInput ? ganaPayoutAccountInput.value.trim() : '';
          const method = ganaPayoutMethodSelect ? ganaPayoutMethodSelect.value : 'PayPal';
          if (!val) {
            if (ganaPayoutStatus) ganaPayoutStatus.textContent = 'Ingresa tu cuenta de cobro';
            return;
          }
          try {
            const res = await fetch('/api/me/referral', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ method: method, account: val }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (ganaPayoutStatus) ganaPayoutStatus.textContent = data.error || 'No se pudo guardar el método';
              return;
            }
            ganaPayoutMethod = method;
            ganaPayoutAccount = val;
            if (ganaPayoutStatus) {
              ganaPayoutStatus.textContent = 'Método de cobro guardado';
              setTimeout(function () { ganaPayoutStatus.textContent = ''; }, 2500);
            }
            renderGanaUI();
          } catch (e) {
            if (ganaPayoutStatus) ganaPayoutStatus.textContent = 'No se pudo conectar con el servidor';
          }
        });
      }

      if (btnGanaWithdraw) {
        btnGanaWithdraw.addEventListener('click', async function () {
          if (!ganaMembershipActive || ganaBalance < 100 || !ganaPayoutAccount) return;
          btnGanaWithdraw.disabled = true;
          try {
            const res = await fetch('/api/me/referral/withdraw', { method: 'POST', headers: { 'X-CSRF-TOKEN': getCsrfToken() } });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (ganaWithdrawStatus) ganaWithdrawStatus.textContent = data.error || 'No se pudo registrar el retiro';
              renderGanaUI();
              return;
            }
            const paid = Number(data.amount || ganaBalance).toFixed(2);
            if (ganaWithdrawStatus) {
              ganaWithdrawStatus.textContent = 'Retiro de $' + paid + ' USD registrado hacia ' + ganaPayoutMethod + ' (' + ganaPayoutAccount + ').';
            }
            loadGanaData();
          } catch (e) {
            if (ganaWithdrawStatus) ganaWithdrawStatus.textContent = 'No se pudo conectar con el servidor';
            renderGanaUI();
          }
        });
      }

      renderGanaUI();
      loadGanaData();
      // Admin KIU (Superadmin): ingresos, cobro automático y gastos (datos reales del servidor)
      let autoExpenseEnabled = true;

      const ADMIN_USERS_PAGE_SIZE = 5;
      let adminUsersPage = 1;

      let adminUsers = [];
      let adminRevenue = null;

      const superadminFooter = document.getElementById('superadmin-sidebar-footer');
      const adminRevPro = document.getElementById('admin-rev-pro');
      const adminRevProSub = document.getElementById('admin-rev-pro-sub');
      const adminRevEstudio = document.getElementById('admin-rev-estudio');
      const adminRevEstudioSub = document.getElementById('admin-rev-estudio-sub');
      const adminRevAnnual = document.getElementById('admin-rev-annual');
      const adminRevAnnualSub = document.getElementById('admin-rev-annual-sub');
      const adminRevTotal = document.getElementById('admin-rev-total');
      const adminUsersTbody = document.getElementById('admin-users-tbody');
      const adminUsersRange = document.getElementById('admin-users-range');
      const adminUsersPages = document.getElementById('admin-users-pages');
      const btnAdminUsersPrev = document.getElementById('btn-admin-users-prev');
      const btnAdminUsersNext = document.getElementById('btn-admin-users-next');
      const adminBillingStatus = document.getElementById('admin-billing-status');
      const btnAdminRunBilling = document.getElementById('btn-admin-run-billing');



      const adminAutoExpenseSwitch = document.getElementById('admin-auto-expense-switch');
      const adminAutoExpenseThumb = document.getElementById('admin-auto-expense-thumb');
      const adminAutoExpenseLabel = document.getElementById('admin-auto-expense-label');

      function renderAdminSummary() {
        if (adminRevenue) {
          if (adminRevPro) adminRevPro.textContent = '$' + Number(adminRevenue.pro || 0).toFixed(2);
          if (adminRevProSub) adminRevProSub.textContent = (adminRevenue.proCount || 0) + ' suscripciones activas';
          if (adminRevEstudio) adminRevEstudio.textContent = '$' + Number(adminRevenue.kiu_pro || 0).toFixed(2);
          if (adminRevEstudioSub) adminRevEstudioSub.textContent = (adminRevenue.kiu_proCount || 0) + ' suscripciones activas';
          if (adminRevAnnual) adminRevAnnual.textContent = '$' + Number(adminRevenue.annual || 0).toFixed(2);
          if (adminRevAnnualSub) adminRevAnnualSub.textContent = (adminRevenue.annualCount || 0) + ' pagos anuales';
          if (adminRevTotal) adminRevTotal.textContent = '$' + Number(adminRevenue.total || 0).toFixed(2);
          return;
        }
        let proSum = 0, proCount = 0;
        let estSum = 0, estCount = 0;
        let annSum = 0;
        adminUsers.forEach(function (u) {
          if (u.status !== 'activo') return;
          if (u.cycle === 'anual') {
            annSum += u.price;
          } else if (u.plan.indexOf('Pro') !== -1) {
            proSum += u.price;
            proCount += 1;
          } else if (u.plan.indexOf('Kiu Pro') !== -1 || u.plan.indexOf('Estudio') !== -1) {
            estSum += u.price;
            estCount += 1;
          }
        });
        if (adminRevPro) adminRevPro.textContent = '$' + proSum.toFixed(2);
        if (adminRevProSub) adminRevProSub.textContent = proCount + ' suscripciones activas';
        if (adminRevEstudio) adminRevEstudio.textContent = '$' + estSum.toFixed(2);
        if (adminRevEstudioSub) adminRevEstudioSub.textContent = estCount + ' suscripciones activas';
        if (adminRevAnnual) adminRevAnnual.textContent = '$' + annSum.toFixed(2);
        if (adminRevTotal) adminRevTotal.textContent = '$' + (proSum + estSum + annSum).toFixed(2);
      }

      function renderAdminUsers() {
        if (!adminUsersTbody) return;
        const total = adminUsers.length;
        const totalPages = Math.max(1, Math.ceil(total / ADMIN_USERS_PAGE_SIZE));
        if (adminUsersPage > totalPages) adminUsersPage = totalPages;
        if (adminUsersPage < 1) adminUsersPage = 1;

        const startIdx = (adminUsersPage - 1) * ADMIN_USERS_PAGE_SIZE;
        const endIdx = Math.min(startIdx + ADMIN_USERS_PAGE_SIZE, total);
        const pageItems = adminUsers.slice(startIdx, endIdx);

        adminUsersTbody.innerHTML = '';
        pageItems.forEach(function (u) {
          const tr = document.createElement('tr');
          tr.className = 'border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 last:border-b-0';

          let badgeClass = 'bg-light-success/15 dark:bg-dark-success/15 text-light-success dark:text-dark-success';
          let statusLabel = 'Activo';
          if (u.status === 'suspendido') {
            badgeClass = 'bg-light-error/15 dark:bg-dark-error/15 text-light-error dark:text-dark-error';
            statusLabel = 'Suspendido (pago pendiente)';
          }

          const cobroText = '$' + u.price + ' / ' + u.cycle;

          let actionsHtml = '<span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">—</span>';
          if (u.hasPaypalSubscription) {
            actionsHtml = '<button type="button" data-admin-act="sync-paypal" data-id="' + escHtml(String(u.id)) + '" class="px-gutter-sm py-gutter-xxs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary">Sincronizar pago</button>';
          }

          tr.innerHTML =
            '<td class="px-gutter-md py-gutter-sm"><p class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">' + escHtml(u.name) + '</p><p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(u.email) + '</p></td>' +
            '<td class="px-gutter-md py-gutter-sm font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">' + escHtml(u.plan) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm"><span class="px-gutter-sm py-gutter-xxs rounded-sm font-label text-label-sm ' + badgeClass + '">' + statusLabel + '</span></td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + cobroText + '</td>' +
            '<td class="px-gutter-md py-gutter-sm text-right">' + actionsHtml + '</td>';
          adminUsersTbody.appendChild(tr);
        });

        if (adminUsersRange) {
          adminUsersRange.textContent = (startIdx + 1) + '–' + endIdx + ' de ' + total;
        }
        if (btnAdminUsersPrev) btnAdminUsersPrev.disabled = adminUsersPage <= 1;
        if (btnAdminUsersNext) btnAdminUsersNext.disabled = adminUsersPage >= totalPages;
        if (adminUsersPages) {
          adminUsersPages.innerHTML = '';
          for (let p = 1; p <= totalPages; p++) {
            const pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.dataset.page = String(p);
            pBtn.textContent = String(p);
            pBtn.className = p === adminUsersPage
              ? 'w-8 h-8 rounded font-mono text-mono-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary transition-colors duration-state-change'
              : 'w-8 h-8 rounded font-mono text-mono-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/70 dark:bg-dark-surface-container/70 text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change';
            adminUsersPages.appendChild(pBtn);
          }
        }

        renderAdminSummary();
      }

      if (btnAdminUsersPrev) {
        btnAdminUsersPrev.addEventListener('click', function () {
          if (adminUsersPage > 1) {
            adminUsersPage -= 1;
            renderAdminUsers();
          }
        });
      }
      if (btnAdminUsersNext) {
        btnAdminUsersNext.addEventListener('click', function () {
          const totalPages = Math.max(1, Math.ceil(adminUsers.length / ADMIN_USERS_PAGE_SIZE));
          if (adminUsersPage < totalPages) {
            adminUsersPage += 1;
            renderAdminUsers();
          }
        });
      }
      if (adminUsersPages) {
        adminUsersPages.addEventListener('click', function (e) {
          const pBtn = e.target.closest('button[data-page]');
          if (!pBtn) return;
          adminUsersPage = Number(pBtn.dataset.page);
          renderAdminUsers();
        });
      }

      function loadAdminPanel() {
        fetch('/api/admin/panel')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data) return;
            adminUsers = Array.isArray(data.users) ? data.users : [];
            adminRevenue = data.revenue || null;
            renderAdminUsers();
          })
          .catch(function () {});
      }

      if (adminUsersTbody) {
        adminUsersTbody.addEventListener('click', async function (e) {
          const btn = e.target.closest('[data-admin-act="sync-paypal"]');
          if (!btn) return;
          btn.disabled = true;
          try {
            const res = await fetch('/api/admin/run-billing', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ userId: btn.dataset.id }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (adminBillingStatus) adminBillingStatus.textContent = data.error || 'No se pudo sincronizar el pago';
              return;
            }
            if (adminBillingStatus) {
              adminBillingStatus.textContent = 'Pago sincronizado con PayPal (' + (data.ok || 0) + ' ok, ' + (data.failed || 0) + ' con problema).';
              setTimeout(function () { adminBillingStatus.textContent = ''; }, 4000);
            }
            loadAdminPanel();
          } catch (err) {
            if (adminBillingStatus) adminBillingStatus.textContent = 'No se pudo conectar con el servidor';
            btn.disabled = false;
          }
        });
      }

      if (btnAdminRunBilling) {
        btnAdminRunBilling.addEventListener('click', async function () {
          btnAdminRunBilling.disabled = true;
          try {
            const res = await fetch('/api/admin/run-billing', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({}),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (adminBillingStatus) adminBillingStatus.textContent = data.error || 'No se pudo ejecutar el cobro automático';
              return;
            }
            if (adminBillingStatus) {
              adminBillingStatus.textContent = 'Cobro automático ejecutado: ' + (data.checked || 0) + ' suscripciones revisadas (' + (data.ok || 0) + ' ok, ' + (data.failed || 0) + ' con problema).';
              setTimeout(function () { adminBillingStatus.textContent = ''; }, 5000);
            }
            loadAdminPanel();
          } catch (err) {
            if (adminBillingStatus) adminBillingStatus.textContent = 'No se pudo conectar con el servidor';
          } finally {
            btnAdminRunBilling.disabled = false;
          }
        });
      }

      let projectPaypalEmail = '';
      let adminExpenses = [];

      const adminExpensesTotal = document.getElementById('admin-expenses-total');
      const adminExpensesTbody = document.getElementById('admin-expenses-tbody');
      const adminExpensesStatus = document.getElementById('admin-expenses-status');
      const adminPaypalProjectDisplay = document.getElementById('admin-paypal-project-display');
      const adminPaypalProjectInput = document.getElementById('admin-paypal-project-input');
      const btnAdminSavePaypalProject = document.getElementById('btn-admin-save-paypal-project');
      const adminExpName = document.getElementById('admin-exp-name');
      const adminExpCat = document.getElementById('admin-exp-cat');
      const adminExpAmount = document.getElementById('admin-exp-amount');
      const adminExpDay = document.getElementById('admin-exp-day');
      const btnAdminAddExpense = document.getElementById('btn-admin-add-expense');

      function expPaidThisMonth(exp) {
        if (!exp.paid_at) return false;
        const d = new Date(exp.paid_at);
        const now = new Date();
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      }

      function renderAdminExpenses() {
        if (!adminExpensesTbody) return;
        adminExpensesTbody.innerHTML = '';
        let total = 0;
        adminExpenses.forEach(function (exp) {
          total += Number(exp.amount) || 0;
          const tr = document.createElement('tr');
          tr.className = 'border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 last:border-b-0';

          const paid = expPaidThisMonth(exp);
          const schedText = (autoExpenseEnabled && exp.auto)
            ? ('Día ' + String(exp.day).padStart(2, '0') + '/mes · PayPal (' + (projectPaypalEmail || 'sin configurar') + ')')
            : ('Día ' + String(exp.day).padStart(2, '0') + '/mes · Manual');
          const autoBadge = (autoExpenseEnabled && exp.auto)
            ? '<button type="button" data-exp-act="toggle-auto" data-id="' + escHtml(String(exp.id)) + '" class="px-gutter-sm py-gutter-xxs rounded-sm bg-light-success/15 dark:bg-dark-success/15 text-light-success dark:text-dark-success font-label text-label-sm">Auto PayPal</button>'
            : '<button type="button" data-exp-act="toggle-auto" data-id="' + escHtml(String(exp.id)) + '" class="px-gutter-sm py-gutter-xxs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm">Pausado</button>';

          tr.innerHTML =
            '<td class="px-gutter-md py-gutter-sm"><p class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">' + escHtml(exp.name) + '</p><p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + (paid ? 'Pagado este mes con PayPal' : schedText) + '</p></td>' +
            '<td class="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">' + escHtml(exp.cat) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">$' + Number(exp.amount).toFixed(2) + '</td>' +
            '<td class="px-gutter-md py-gutter-sm">' + autoBadge + '</td>' +
            '<td class="px-gutter-md py-gutter-sm text-right"><div class="inline-flex items-center gap-gutter-xs"><button type="button" data-exp-act="pay-now" data-id="' + escHtml(String(exp.id)) + '" class="px-gutter-xs py-gutter-xxs rounded border border-light-primary/60 dark:border-dark-primary/60 text-light-primary dark:text-dark-primary font-label text-label-sm hover:bg-light-primary/10 dark:hover:bg-dark-primary/10">Pagar ahora</button><button type="button" data-exp-act="remove" data-id="' + escHtml(String(exp.id)) + '" class="px-gutter-xs py-gutter-xxs rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm hover:text-light-error dark:hover:text-dark-error">Quitar</button></div></td>';
          adminExpensesTbody.appendChild(tr);
        });
        if (adminExpensesTotal) adminExpensesTotal.textContent = '$' + total.toFixed(2) + ' / mes';
      }

      function loadAdminExpenses() {
        fetch('/api/admin/expenses')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data) return;
            adminExpenses = Array.isArray(data.expenses) ? data.expenses : [];
            projectPaypalEmail = data.projectPaypalEmail || '';
            autoExpenseEnabled = data.autoEnabled !== false;
            if (adminPaypalProjectDisplay) adminPaypalProjectDisplay.textContent = projectPaypalEmail || 'Sin configurar';
            if (adminPaypalProjectInput) adminPaypalProjectInput.value = projectPaypalEmail;
            if (adminAutoExpenseSwitch && adminAutoExpenseThumb) {
              adminAutoExpenseSwitch.setAttribute('aria-checked', String(autoExpenseEnabled));
              if (autoExpenseEnabled) {
                adminAutoExpenseSwitch.classList.remove('bg-light-outline', 'dark:bg-dark-outline');
                adminAutoExpenseSwitch.classList.add('bg-light-primary', 'dark:bg-dark-primary');
                adminAutoExpenseThumb.classList.add('translate-x-5');adminAutoExpenseThumb.classList.remove('translate-x-1');
                if (adminAutoExpenseLabel) adminAutoExpenseLabel.textContent = 'Pago automático PayPal activo';
              } else {
                adminAutoExpenseSwitch.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
                adminAutoExpenseSwitch.classList.add('bg-light-outline', 'dark:bg-dark-outline');
                adminAutoExpenseThumb.classList.remove('translate-x-5');adminAutoExpenseThumb.classList.add('translate-x-1');
                if (adminAutoExpenseLabel) adminAutoExpenseLabel.textContent = 'Pago automático pausado (manual)';
              }
            }
            renderAdminExpenses();
          })
          .catch(function () {});
      }

      if (btnAdminSavePaypalProject) {
        btnAdminSavePaypalProject.addEventListener('click', async function () {
          const val = adminPaypalProjectInput ? adminPaypalProjectInput.value.trim() : '';
          if (!val || !val.includes('@')) {
            if (adminExpensesStatus) adminExpensesStatus.textContent = 'Ingresa un correo PayPal válido';
            return;
          }
          try {
            const res = await fetch('/api/admin/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ projectPaypalEmail: val }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (adminExpensesStatus) adminExpensesStatus.textContent = data.error || 'No se pudo actualizar el PayPal del proyecto';
              return;
            }
            projectPaypalEmail = val;
            if (adminPaypalProjectDisplay) adminPaypalProjectDisplay.textContent = projectPaypalEmail;
            if (adminExpensesStatus) {
              adminExpensesStatus.textContent = 'Cuenta PayPal del proyecto actualizada a ' + projectPaypalEmail;
              setTimeout(function () { adminExpensesStatus.textContent = ''; }, 3000);
            }
            renderAdminExpenses();
          } catch (e) {
            if (adminExpensesStatus) adminExpensesStatus.textContent = 'No se pudo conectar con el servidor';
          }
        });
      }

      if (btnAdminAddExpense) {
        btnAdminAddExpense.addEventListener('click', async function () {
          const name = adminExpName ? adminExpName.value.trim() : '';
          const cat = adminExpCat ? adminExpCat.value : 'Base de datos';
          const amt = Number(adminExpAmount ? adminExpAmount.value : 0);
          const day = Math.min(28, Math.max(1, Number(adminExpDay ? adminExpDay.value : 1) || 1));
          if (!name || !amt || amt <= 0) {
            if (adminExpensesStatus) adminExpensesStatus.textContent = 'Ingresa nombre del servicio y monto mensual válido';
            return;
          }
          try {
            const res = await fetch('/api/admin/expenses', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
              body: JSON.stringify({ name: name, cat: cat, amount: amt, day: day }),
            });
            const data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              if (adminExpensesStatus) adminExpensesStatus.textContent = data.error || 'No se pudo vincular el gasto';
              return;
            }
            if (adminExpName) adminExpName.value = '';
            if (adminExpAmount) adminExpAmount.value = '';
            if (adminExpensesStatus) {
              adminExpensesStatus.textContent = name + ' vinculado y programado para cobro automático el día ' + day + ' desde PayPal (' + (projectPaypalEmail || 'sin configurar') + ').';
            }
            loadAdminExpenses();
          } catch (e) {
            if (adminExpensesStatus) adminExpensesStatus.textContent = 'No se pudo conectar con el servidor';
          }
        });
      }

      if (adminExpensesTbody) {
        adminExpensesTbody.addEventListener('click', async function (e) {
          const btn = e.target.closest('[data-exp-act]');
          if (!btn) return;
          const id = btn.dataset.id;
          const act = btn.dataset.expAct;
          const exp = adminExpenses.find(function (x) { return String(x.id) === String(id); });
          if (!exp) return;
          try {
            let res;
            if (act === 'toggle-auto') {
              res = await fetch('/api/admin/expenses', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ id: id, auto: !exp.auto }),
              });
            } else if (act === 'pay-now') {
              res = await fetch('/api/admin/expenses', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ id: id, paid: true }),
              });
              if (adminExpensesStatus) {
                adminExpensesStatus.textContent = 'Pago de $' + Number(exp.amount).toFixed(2) + ' a ' + exp.name + ' registrado desde PayPal (' + (projectPaypalEmail || 'sin configurar') + ').';
              }
            } else if (act === 'remove') {
              res = await fetch('/api/admin/expenses', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
                body: JSON.stringify({ id: id }),
              });
            } else {
              return;
            }
            if (!res.ok) {
              const data = await res.json().catch(function () { return {}; });
              if (adminExpensesStatus) adminExpensesStatus.textContent = data.error || 'No se pudo actualizar el gasto';
              return;
            }
            loadAdminExpenses();
          } catch (err) {
            if (adminExpensesStatus) adminExpensesStatus.textContent = 'No se pudo conectar con el servidor';
          }
        });
      }

      const btnAdminExpensesToggle = document.getElementById('btn-admin-expenses-toggle');
      const adminExpensesBody = document.getElementById('admin-expenses-body');
      const adminExpensesToggleLabel = document.getElementById('admin-expenses-toggle-label');
      const adminExpensesToggleIcon = document.getElementById('admin-expenses-toggle-icon');
      if (btnAdminExpensesToggle && adminExpensesBody) {
        btnAdminExpensesToggle.addEventListener('click', function () {
          const willOpen = adminExpensesBody.hidden;
          adminExpensesBody.hidden = !willOpen;
          btnAdminExpensesToggle.setAttribute('aria-expanded', String(willOpen));
          if (adminExpensesToggleLabel) adminExpensesToggleLabel.textContent = willOpen ? 'Ocultar' : 'Desplegar';
          if (adminExpensesToggleIcon) adminExpensesToggleIcon.classList.toggle('rotate-180', willOpen);
        });
      }

      if (adminAutoExpenseSwitch && adminAutoExpenseThumb) {
        adminAutoExpenseSwitch.addEventListener('click', function () {
          autoExpenseEnabled = !autoExpenseEnabled;
          adminAutoExpenseSwitch.setAttribute('aria-checked', String(autoExpenseEnabled));
          if (autoExpenseEnabled) {
            adminAutoExpenseSwitch.classList.remove('bg-light-outline', 'dark:bg-dark-outline');
            adminAutoExpenseSwitch.classList.add('bg-light-primary', 'dark:bg-dark-primary');
            adminAutoExpenseThumb.classList.add('translate-x-5');adminAutoExpenseThumb.classList.remove('translate-x-1');
            if (adminAutoExpenseLabel) {
              adminAutoExpenseLabel.textContent = 'Pago automático PayPal activo';
              adminAutoExpenseLabel.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
              adminAutoExpenseLabel.classList.add('text-light-success', 'dark:text-dark-success');
            }
          } else {
            adminAutoExpenseSwitch.classList.remove('bg-light-primary', 'dark:bg-dark-primary');
            adminAutoExpenseSwitch.classList.add('bg-light-outline', 'dark:bg-dark-outline');
            adminAutoExpenseThumb.classList.remove('translate-x-5');adminAutoExpenseThumb.classList.add('translate-x-1');
            if (adminAutoExpenseLabel) {
              adminAutoExpenseLabel.textContent = 'Pago automático pausado (manual)';
              adminAutoExpenseLabel.classList.remove('text-light-success', 'dark:text-dark-success');
              adminAutoExpenseLabel.classList.add('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
            }
          }
          fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() },
            body: JSON.stringify({ autoEnabled: autoExpenseEnabled }),
          }).catch(function () {});
          renderAdminExpenses();
        });
      }

      // Reproductor de video tutorial en el header derecho de Guía: muestra el panel real con desplazamiento y narración por voz
      const clipGuideModules = [
        {
          title: '1. Inicio — Centro de Captura',
          viewId: 'view-inicio',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 30, cursorY: 36, text: 'En Inicio, pega el enlace público de tu directo de YouTube, Facebook, Kick o Twitch.' },
            { scrollPct: 0.32, cursorX: 68, cursorY: 42, text: 'Ajusta la cantidad de clips, duración mínima, duración máxima y calidad de captura.' },
            { scrollPct: 0.68, cursorX: 46, cursorY: 54, text: 'Sigue en vivo el estado de las producciones desde Captura y Edición hasta Entrega.' },
            { scrollPct: 1, cursorX: 52, cursorY: 64, text: 'Cuando termina la entrega, tus clips aparecen abajo en Revisar clips listos para revisar.' }
          ]
        },
        {
          title: '2. Mi marca',
          viewId: 'view-mi-marca',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 28, cursorY: 38, text: 'En Mi marca, sube tu logotipo y define en qué esquina irá sobre el clip vertical.' },
            {scrollPct: 1, cursorX: 74, cursorY: 48, text: 'Comprueba el resultado en la vista previa nueve dieciséis antes de guardar.' }
          ]
        },
        {
          title: '3. En directo',
          viewId: 'view-en-directo',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 34, cursorY: 36, text: 'En directo supervisa la señal capturada desde el enlace público de tu transmisión.' },
            {scrollPct: 1, cursorX: 72, cursorY: 42, text: 'Usa los controles rápidos para pausar o detener la captura al finalizar.' }
          ]
        },
        {
          title: '4. Clips',
          viewId: 'view-clips',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 32, cursorY: 28, text: 'En Clips, selecciona la carpeta del directo en el filtro superior para ver sus cortes.' },
            {scrollPct: 1, cursorX: 66, cursorY: 64, text: 'Envía cualquier clip directo a Revisión o ábrelo en el Editor de subtítulos.' }
          ]
        },
        {
          title: '7. Publicaciones y Calendario',
          viewId: 'view-publicaciones',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 34, cursorY: 34, text: 'En Publicaciones ves qué clips están listos para salir en cada red social.' },
            { scrollPct: 0.55, cursorX: 60, cursorY: 50, text: 'Programa la fecha y hora de salida para mantener una frecuencia constante.' },
            { scrollPct: 1, cursorX: 46, cursorY: 62, text: 'Consulta el Calendario mensual para revisar toda tu agenda de publicaciones.' }
          ]
        },
        {
          title: '8. Configuración',
          viewId: 'view-configuracion',
          stepMs: 4200,
          keyframes: [
            { scrollPct: 0, cursorX: 34, cursorY: 36, text: 'En Configuración elige el modo de automatización: Automático, Semiautomático o Manual.' },
            { scrollPct: 0.55, cursorX: 54, cursorY: 52, text: 'Define la duración mínima, máxima y resolución predeterminada para cada captura.' },
            { scrollPct: 1, cursorX: 42, cursorY: 66, text: 'Tus preferencias se sincronizan automáticamente con el Centro de Captura en Inicio.' }
          ]
        }
      ];


      const guideModules = clipGuideModules;

      let activeModIdx = 0;
      let activeStepIdx = 0;
      let elapsedMs = 0;
      let tutPlaying = false;
      let tutTickTimer = null;
      let voiceEnabled = true;

      const tutPlayerEl = document.getElementById('ayuda-tutorial-player');
      const tutViewport = document.getElementById('tut-video-viewport');
      const tutScaleBox = document.getElementById('tut-scale-box');
      const tutScrollTrack = document.getElementById('tut-scroll-track');
      const tutCursor = document.getElementById('tut-cursor');
      const tutCenterPlay = document.getElementById('tut-center-play');
      const tutPlayerTitle = document.getElementById('tut-player-title');
      const tutPlayerCounter = document.getElementById('tut-player-counter');
      const tutTimecode = document.getElementById('tut-timecode');
      const tutSeekBar = document.getElementById('tut-seek-bar');
      const tutPlayerCaption = document.getElementById('tut-player-caption');
      const tutProgressBar = document.getElementById('tut-progress-bar');
      const btnTutPlay = document.getElementById('btn-tut-play');
      const tutPlayIcon = document.getElementById('tut-play-icon');
      const btnTutVoice = document.getElementById('btn-tut-voice');
      const tutVoiceIcon = document.getElementById('tut-voice-icon');
      const tutPlayBlockBtns = document.querySelectorAll('[data-tut-play-block]');
      const ayudaBlocksClip = document.getElementById('ayuda-blocks-clip');

      function formatSec(ms) {
        const s = Math.max(0, Math.floor(ms / 1000));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
      }

      function updateStageScale() {
        if (!tutViewport || !tutScaleBox) return;
        const w = tutViewport.getBoundingClientRect().width;
        const h = tutViewport.getBoundingClientRect().height;
        if (w > 0) {
          var scale = w / 1080;
          tutScaleBox.style.transform = 'scale(' + scale + ')';
          tutScaleBox.style.height = (h / scale) + 'px';
        }
      }

      function mountModulePanel(modIdx) {
        if (!tutScrollTrack) return;
        const mod = guideModules[modIdx];
        const sourceEl = document.getElementById(mod.viewId);
        tutScrollTrack.innerHTML = '';
        if (sourceEl) {
          const clone = sourceEl.cloneNode(true);
          clone.removeAttribute('hidden');
          clone.removeAttribute('id');
          clone.classList.remove('hidden');
          clone.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
          tutScrollTrack.appendChild(clone);
        }
        tutScrollTrack.style.transform = 'translateY(0px)';
        updateStageScale();
      }

      function speakTut(text) {
        if (!voiceEnabled) return;
        try {
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = 'es-ES';
            utter.rate = 1.02;
            window.speechSynthesis.speak(utter);
          }
        } catch (err) {}
      }

      function applyFrameAt(modIdx, stepIdx, withVoice) {
        const mod = guideModules[modIdx];
        const kf = mod.keyframes[stepIdx];
        activeStepIdx = stepIdx;

        if (tutPlayerCounter) tutPlayerCounter.textContent = (stepIdx + 1) + '/' + mod.keyframes.length;
        if (tutPlayerCaption) tutPlayerCaption.textContent = kf.text;

        // Desplazar el panel clonado dentro del reproductor según el progreso vertical del bloque
        if (tutScrollTrack && tutViewport) {
          const scale = (tutViewport.getBoundingClientRect().width || 540) / 1080;
          const visibleVirtualH = (tutViewport.getBoundingClientRect().height || 304) / (scale || 0.5);
          const totalVirtualH = tutScrollTrack.scrollHeight || visibleVirtualH;
          const maxScroll = Math.max(0, totalVirtualH - visibleVirtualH + 24);
          const offsetY = Math.round(maxScroll * kf.scrollPct);
          tutScrollTrack.style.transform = 'translateY(-' + offsetY + 'px)';
        }

        if (tutCursor) {
          tutCursor.style.left = kf.cursorX + '%';
          tutCursor.style.top = kf.cursorY + '%';
        }

        if (withVoice && kf.text) speakTut(kf.text);
      }

      function updateTimeUI() {
        const mod = guideModules[activeModIdx];
        const totalMs = mod.keyframes.length * mod.stepMs;
        const pct = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));
        if (tutProgressBar) tutProgressBar.style.width = pct + '%';
        if (tutTimecode) tutTimecode.textContent = formatSec(elapsedMs) + ' / ' + formatSec(totalMs);
      }

      function loadVideoModule(modIdx, startAtMs) {
        activeModIdx = ((modIdx % guideModules.length) + guideModules.length) % guideModules.length;
        const mod = guideModules[activeModIdx];
        elapsedMs = startAtMs || 0;
        if (tutPlayerTitle) tutPlayerTitle.textContent = mod.title;
        mountModulePanel(activeModIdx);
        const stepIdx = Math.min(mod.keyframes.length - 1, Math.floor(elapsedMs / mod.stepMs));
        applyFrameAt(activeModIdx, stepIdx, false);
        updateTimeUI();
      }

      function pauseVideoTutorial() {
        tutPlaying = false;
        if (tutTickTimer) { clearInterval(tutTickTimer); tutTickTimer = null; }
        if (tutPlayIcon) tutPlayIcon.textContent = 'play_arrow';
        if (tutCenterPlay) tutCenterPlay.classList.remove('opacity-0', 'pointer-events-none');
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (err) {}
      }

      function playVideoTutorial(modIdx, startStepIdx) {
        const targetMod = (typeof modIdx === 'number') ? ((modIdx % guideModules.length) + guideModules.length) % guideModules.length : activeModIdx;
        if (targetMod !== activeModIdx || !tutScrollTrack.children.length) {
          loadVideoModule(targetMod, (startStepIdx || 0) * guideModules[targetMod].stepMs);
        } else if (typeof startStepIdx === 'number') {
          elapsedMs = startStepIdx * guideModules[targetMod].stepMs;
        }

        if (tutTickTimer) { clearInterval(tutTickTimer); tutTickTimer = null; }
        tutPlaying = true;
        if (tutPlayIcon) tutPlayIcon.textContent = 'pause';
        if (tutCenterPlay) tutCenterPlay.classList.add('opacity-0', 'pointer-events-none');

        const mod = guideModules[activeModIdx];
        const totalMs = mod.keyframes.length * mod.stepMs;
        if (elapsedMs >= totalMs) elapsedMs = 0;

        const initialStep = Math.min(mod.keyframes.length - 1, Math.floor(elapsedMs / mod.stepMs));
        updateStageScale();
        applyFrameAt(activeModIdx, initialStep, true);
        updateTimeUI();

        tutTickTimer = setInterval(function () {
          elapsedMs += 150;
          if (elapsedMs >= totalMs) {
            elapsedMs = 0;
          }
          const nextStep = Math.min(mod.keyframes.length - 1, Math.floor(elapsedMs / mod.stepMs));
          if (nextStep !== activeStepIdx) {
            applyFrameAt(activeModIdx, nextStep, true);
          }
          updateTimeUI();
        }, 150);
      }




      function toggleVideoPlay() {
        if (tutPlaying) pauseVideoTutorial();
        else playVideoTutorial(activeModIdx);
      }

      if (btnTutPlay) btnTutPlay.addEventListener('click', toggleVideoPlay);
      if (tutViewport) tutViewport.addEventListener('click', toggleVideoPlay);

      if (tutSeekBar) {
        tutSeekBar.addEventListener('click', function (e) {
          const rect = tutSeekBar.getBoundingClientRect();
          const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / (rect.width || 1)));
          const mod = guideModules[activeModIdx];
          const totalMs = mod.keyframes.length * mod.stepMs;
          elapsedMs = Math.round(ratio * totalMs);
          const stepIdx = Math.min(mod.keyframes.length - 1, Math.floor(elapsedMs / mod.stepMs));
          applyFrameAt(activeModIdx, stepIdx, tutPlaying);
          updateTimeUI();
        });
      }

      if (btnTutVoice) {
        btnTutVoice.addEventListener('click', function () {
          voiceEnabled = !voiceEnabled;
          if (tutVoiceIcon) tutVoiceIcon.textContent = voiceEnabled ? 'volume_up' : 'volume_off';
          if (!voiceEnabled) {
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (err) {}
          } else {
            const kf = guideModules[activeModIdx].keyframes[activeStepIdx];
            if (kf && kf.text) speakTut(kf.text);
          }
        });
      }

      tutPlayBlockBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = Number(btn.dataset.tutPlayBlock);
          if (tutPlayerEl) tutPlayerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          playVideoTutorial(idx, 0);
        });
      });

      if (typeof ResizeObserver !== 'undefined' && tutViewport) {
        new ResizeObserver(updateStageScale).observe(tutViewport);
      }
      const viewAyudaEl = document.getElementById('view-ayuda');
      if (typeof MutationObserver !== 'undefined' && viewAyudaEl) {
        new MutationObserver(function () {
          if (!viewAyudaEl.hasAttribute('hidden') && !viewAyudaEl.classList.contains('hidden')) {
            updateStageScale();
          } else if (tutPlaying) {
            pauseVideoTutorial();
          }
        }).observe(viewAyudaEl, { attributes: true, attributeFilter: ['hidden', 'class'] });
      }
      window.addEventListener('resize', updateStageScale);
      document.querySelectorAll('[data-view="ayuda"]').forEach(function (el) {
        el.addEventListener('click', function () {
          updateStageScale();
          setTimeout(updateStageScale, 40);
        });
      });

      loadVideoModule(0, 0);

      renderAdminUsers();
      renderAdminExpenses();
      loadAdminPanel();
      loadAdminExpenses();

      // OAuth callback: redirigido desde /api/social/callback a la SPA shell.
      (function () {
        var q = new URLSearchParams(window.location.search);
        var connected = q.get('social_connected');
        var error = q.get('social_error');
        if (connected || error) {
          switchView('configuracion');
          if (connected) {
            showCfgStatus(connected + ' conectado', false);
          } else if (error) {
            showCfgStatus('Error al conectar: ' + error, true);
          }
          try { window.history.replaceState({}, document.title, window.location.pathname); } catch (e) {}
        }
      })();
    })();
(function(__f){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',__f); else __f(); })(function () {
  var b = document.getElementById('btn-logout');
  if (b) b.addEventListener('click', function () { try { localStorage.clear(); } catch (e) {} window.location.href = '/api/auth/signout'; });
});
(function(__f){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',__f); else __f(); })(function () {
  fetch('/api/me')
    .then(function (r) { if (r.status === 401) { window.location.href = '/login'; return null; } return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data) return;
      if (window.__kiuApplyPerfilPreload) window.__kiuApplyPerfilPreload(data);
      if (window.__kiuApplyPlanesPreload) window.__kiuApplyPlanesPreload(data);
      window.__kiuIsOwner = !!(data.entitlement && data.entitlement.owner);
      var superFooter = document.getElementById('superadmin-sidebar-footer');
      if (superFooter) superFooter.hidden = false;
    })
    .catch(function () {});
  fetch('/api/me/referral')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (data && window.__kiuApplyGanaPreload) window.__kiuApplyGanaPreload(data);
    })
    .catch(function () {});
});
