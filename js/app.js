(() => {
  'use strict';

  const STORAGE_KEYS = {
    SAVED: 'classtalk_saved_ids_v1',
    VOICE: 'classtalk_voice_pref_v1',
  };

  const VOICE_PROFILES = {
    'us-female': {
      lang: 'en-US',
      gender: 'female',
      preferredNames: [
        'aria',
        'jenny',
        'ava',
        'emma',
        'michelle',
        'google us english',
        'samantha',
        'allison',
        'victoria',
        'joanna',
        'kimberly',
        'kendra',
        'salli',
        'ivy',
        'zira',
        'susan',
      ],
      oppositeNames: ['guy', 'david', 'alex', 'matthew', 'andrew', 'christopher', 'eric', 'steffan', 'mark', 'brian', 'roger', 'joey', 'justin', 'fred'],
      fallbackPitch: 1.05,
    },
    'us-male': {
      lang: 'en-US',
      gender: 'male',
      preferredNames: [
        'andrew',
        'brian',
        'guy',
        'christopher',
        'eric',
        'steffan',
        'roger',
        'alex',
        'matthew',
        'joey',
        'justin',
        'david',
        'mark',
        'fred',
      ],
      oppositeNames: ['aria', 'jenny', 'samantha', 'zira', 'ava', 'michelle', 'allison', 'susan', 'victoria', 'joanna', 'kimberly', 'kendra', 'salli', 'ivy', 'emma'],
      fallbackPitch: 0.92,
    },
    'uk-female': {
      lang: 'en-GB',
      gender: 'female',
      preferredNames: [
        'sonia',
        'libby',
        'maisie',
        'google uk english female',
        'serena',
        'martha',
        'kate',
        'stephanie',
        'amy',
        'emma',
        'hazel',
        'susan',
      ],
      oppositeNames: ['ryan', 'george', 'arthur', 'daniel', 'oliver', 'thomas', 'brian', 'google uk english male'],
      fallbackPitch: 1.05,
    },
    'uk-male': {
      lang: 'en-GB',
      gender: 'male',
      preferredNames: [
        'ryan',
        'thomas',
        'google uk english male',
        'daniel',
        'arthur',
        'oliver',
        'brian',
        'george',
      ],
      oppositeNames: ['sonia', 'libby', 'martha', 'serena', 'hazel', 'kate', 'stephanie', 'maisie', 'amy', 'emma', 'google uk english female'],
      fallbackPitch: 0.92,
    },
  };

  const state = {
    data: null,
    allPhrases: [],
    allSubsections: [],
    subsectionMap: new Map(),
    sectionMap: new Map(),
    academicMap: new Map(),
    phraseMap: new Map(),
    activeView: 'all', // 'all' | 'saved' | 'practice' | sectionId (e.g. '1.1')
    searchQuery: '',
    savedIds: new Set(),
    voicePref: 'us-female',
    voices: [],
    visiblePhrases: [],
    speakingPhraseId: null,
    currentAudio: null,
    isPlayingSection: false,
    sectionPlayIndex: 0,
    playbackToken: 0,
    sequenceTimer: null,
    toastTimer: null,
    practice: {
      mode: 'situations', // 'situations' | 'paraphrase' | 'simulator'
      partFilter: 'all', // 'all' | 'part-1' | 'part-2' | 'part-3'
      deck: [],
      index: 0,
      flipped: false,
      showHints: false,
      showAllModels: false,
      confidentCount: 0,
      reviewCount: 0,
      completed: false,
    },
    lesson: {
      deckId: 'acad-math',
      slideIndex: 0,
      exampleIndex: 0,
      revealedAdj: {},
      revealedMath: {},
      equationIndex: 0,
      equationStep: 0,
    },
  };

  const dom = {};

  function cacheDom() {
    dom.sidebar = document.getElementById('sidebar');
    dom.sidebarOverlay = document.getElementById('sidebarOverlay');
    dom.openSidebarBtn = document.getElementById('openSidebarBtn');
    dom.closeSidebarBtn = document.getElementById('closeSidebarBtn');
    dom.brandHomeLink = document.getElementById('brandHomeLink');
    dom.sidebarNav = document.getElementById('sidebarNav');
    dom.partsNavContainer = document.getElementById('partsNavContainer');
    dom.allCountBadge = document.getElementById('allCountBadge');
    dom.savedCountBadge = document.getElementById('savedCountBadge');
    dom.searchInput = document.getElementById('searchInput');
    dom.clearSearchBtn = document.getElementById('clearSearchBtn');
    dom.voiceSelect = document.getElementById('voiceSelect');
    dom.speechWarning = document.getElementById('speechWarning');
    dom.sectionHero = document.getElementById('sectionHero');
    dom.sectionKicker = document.getElementById('sectionKicker');
    dom.sectionTitle = document.getElementById('sectionTitle');
    dom.sectionDescription = document.getElementById('sectionDescription');
    dom.playSectionBtn = document.getElementById('playSectionBtn');
    dom.playSectionLabel = document.getElementById('playSectionLabel');
    dom.visibleCountPill = document.getElementById('visibleCountPill');
    dom.searchScopeHint = document.getElementById('searchScopeHint');
    dom.subsectionPills = document.getElementById('subsectionPills');
    dom.phrasesContainer = document.getElementById('phrasesContainer');
    dom.practiceStudio = document.getElementById('practiceStudio');
    dom.academicLesson = document.getElementById('academicLesson');
    dom.toast = document.getElementById('toast');
  }

  /* ===========================
     Storage Helpers
     =========================== */

  function loadPreferences() {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEYS.SAVED);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed)) {
          state.savedIds = new Set(parsed);
        }
      }
    } catch (_) {
      state.savedIds = new Set();
    }

    try {
      const voiceRaw = localStorage.getItem(STORAGE_KEYS.VOICE);
      if (voiceRaw && VOICE_PROFILES[voiceRaw]) {
        state.voicePref = voiceRaw;
      }
    } catch (_) {
      state.voicePref = 'us-female';
    }

    dom.voiceSelect.value = state.voicePref;
  }

  function persistSavedIds() {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify([...state.savedIds]));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function persistVoicePref() {
    try {
      localStorage.setItem(STORAGE_KEYS.VOICE, state.voicePref);
    } catch (_) {
      // Ignore storage errors
    }
  }

  /* ===========================
     Web Speech API & Smart Voice Matching
     =========================== */

  function isSpeechSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function refreshVoices() {
    if (!isSpeechSupported()) return;
    const loaded = window.speechSynthesis.getVoices();
    if (loaded && loaded.length) {
      state.voices = loaded;
      updateVoiceTooltip();
    }
  }

  function normalizeLang(lang) {
    return (lang || '').replace('_', '-').toLowerCase();
  }

  function nameMatchesAny(voiceNameLower, list) {
    return list.some((token) => voiceNameLower.includes(token));
  }

  function scoreVoiceQuality(voice) {
    const n = (voice.name || '').toLowerCase();
    let score = 0;

    // Strongly prefer neural / natural / cloud voices
    if (n.includes('natural') || n.includes('neural')) score += 100;
    if (n.includes('online') || n.includes('enhanced') || n.includes('premium') || n.includes('wavenet')) score += 60;
    if (n.includes('google')) score += 55;
    if (!voice.localService) score += 25;

    // Penalize legacy robotic Windows desktop SAPI5 voices
    if (
      n.includes('desktop') ||
      (n.includes('microsoft') &&
        !n.includes('natural') &&
        !n.includes('online') &&
        /(zira|david|mark|hazel|george|susan)/.test(n))
    ) {
      score -= 40;
    }

    return score;
  }

  function updateVoiceTooltip() {
    if (!dom.voiceSelect) return;
    const labels = {
      'us-female': 'Neural Voice: Emma (en-US)',
      'us-male': 'Neural Voice: Andrew (en-US)',
      'uk-female': 'Neural Voice: Sonia (en-GB)',
      'uk-male': 'Neural Voice: Ryan (en-GB)',
    };
    dom.voiceSelect.title = labels[state.voicePref] || 'Select pronunciation voice';
  }

  function resolveVoice(profileKey) {
    const profile = VOICE_PROFILES[profileKey] || VOICE_PROFILES['us-female'];
    const targetLang = normalizeLang(profile.lang);
    const voices = state.voices.length ? state.voices : (isSpeechSupported() ? window.speechSynthesis.getVoices() : []);

    if (!voices || !voices.length) {
      return { voice: null, lang: profile.lang, pitch: 1.0 };
    }

    const accentVoices = voices.filter((v) => {
      const l = normalizeLang(v.lang);
      return l === targetLang || l.startsWith(targetLang + '-');
    });

    const pool = accentVoices.length
      ? accentVoices
      : voices.filter((v) => normalizeLang(v.lang).startsWith('en'));

    if (!pool.length) {
      return { voice: null, lang: profile.lang, pitch: 1.0 };
    }

    // 1. Try matching preferred names in priority order (preferring higher quality voices)
    let matchedByName = [];
    for (let i = 0; i < profile.preferredNames.length; i++) {
      const kw = profile.preferredNames[i];
      const hits = pool.filter((v) => (v.name || '').toLowerCase().includes(kw));
      if (hits.length) {
        hits.forEach((v) => {
          matchedByName.push({ voice: v, priority: i, quality: scoreVoiceQuality(v) });
        });
      }
    }

    // Also check explicit gender label in voice name (e.g. "Female" / "Male")
    const explicitGenderHits = pool.filter((v) => {
      const n = (v.name || '').toLowerCase();
      return n.includes(profile.gender) && !nameMatchesAny(n, profile.oppositeNames);
    });
    explicitGenderHits.forEach((v) => {
      matchedByName.push({ voice: v, priority: 5, quality: scoreVoiceQuality(v) });
    });

    if (matchedByName.length) {
      matchedByName.sort((a, b) => {
        // Prefer strong quality (e.g. Natural/Online) first, then preferred list order
        if (b.quality !== a.quality) return b.quality - a.quality;
        return a.priority - b.priority;
      });
      return {
        voice: matchedByName[0].voice,
        lang: profile.lang,
        pitch: 1.0,
      };
    }

    // 2. Fallback: pick best available voice in the closest accent, apply subtle pitch adjustment
    const sortedFallback = [...pool].sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));
    return {
      voice: sortedFallback[0],
      lang: profile.lang,
      pitch: profile.fallbackPitch,
    };
  }

  function prepareSpeechText(text) {
    let spoken = text;
    if (spoken.includes('→')) {
      spoken = spoken.split('→').slice(1).join(' ');
    }
    return spoken
      .replace(/\s*\(informal\)/gi, '')
      .replace(/\s*\(or:\s*([^)]+)\)/gi, ', or $1')
      .replace(/\s*\/\s*/g, ' or ')
      .replace(/\[([^\]]+)\]/g, '$1')
      .replace(/—/g, ', ')
      .replace(/,\s+(everybody|everyone|class|please|students|folks|guys|team|all)\b/gi, ' $1')
      .replace(/^(OK|Okay|Right|Well|Now|Yes|No|Alright|Come on|So),\s+/i, '$1 ')
      .replace(/\bBudi Pranoto\b/g, 'Boodee Prahnotoh')
      .replace(/\bBudi\b/g, 'Boodee')
      .replace(/\(piket\)/gi, 'peeket')
      .trim();
  }

  function stopPlayback() {
    state.playbackToken += 1;
    if (state.sequenceTimer) {
      clearTimeout(state.sequenceTimer);
      state.sequenceTimer = null;
    }
    state.isPlayingSection = false;
    state.sectionPlayIndex = 0;
    state.speakingPhraseId = null;

    if (state.currentAudio) {
      try {
        state.currentAudio.onended = null;
        state.currentAudio.onerror = null;
        state.currentAudio.pause();
        state.currentAudio.removeAttribute('src');
        state.currentAudio.load();
      } catch (_) {
        // Ignore media reset errors
      }
      state.currentAudio = null;
    }

    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }

    updateSpeakingCardUI();
    updatePlaySectionButtonUI();
  }

  function speakWithWebSpeech(phrase, activeToken, onComplete) {
    if (!isSpeechSupported()) {
      if (state.playbackToken === activeToken) {
        if (typeof onComplete === 'function') {
          onComplete();
        } else {
          state.speakingPhraseId = null;
          updateSpeakingCardUI();
        }
      }
      return;
    }

    window.speechSynthesis.cancel();

    const { voice, lang, pitch } = resolveVoice(state.voicePref);
    const utterance = new SpeechSynthesisUtterance(prepareSpeechText(phrase.en));
    utterance.lang = lang;
    utterance.rate = 1.0; // Strictly normal speaking speed
    utterance.pitch = pitch;
    if (voice) {
      utterance.voice = voice;
    }

    const finish = () => {
      if (state.playbackToken !== activeToken) return;
      if (typeof onComplete === 'function') {
        onComplete();
      } else {
        state.speakingPhraseId = null;
        updateSpeakingCardUI();
      }
    };

    utterance.onend = finish;
    utterance.onerror = (evt) => {
      if (evt && (evt.error === 'interrupted' || evt.error === 'canceled')) {
        return;
      }
      finish();
    };

    window.speechSynthesis.speak(utterance);
  }

  function speakPhrase(phrase, options = {}) {
    const { onComplete, token } = options;
    const activeToken = token !== undefined ? token : ++state.playbackToken;

    if (state.sequenceTimer) {
      clearTimeout(state.sequenceTimer);
      state.sequenceTimer = null;
    }

    if (state.currentAudio) {
      try {
        state.currentAudio.onended = null;
        state.currentAudio.onerror = null;
        state.currentAudio.pause();
      } catch (_) {
        // Ignore pause errors
      }
      state.currentAudio = null;
    }

    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }

    state.speakingPhraseId = phrase.id;
    updateSpeakingCardUI();

    const finish = () => {
      if (state.playbackToken !== activeToken) return;
      state.currentAudio = null;
      if (typeof onComplete === 'function') {
        onComplete();
      } else {
        state.speakingPhraseId = null;
        updateSpeakingCardUI();
      }
    };

    const audioUrl = `audio/${state.voicePref}/${phrase.id}.mp3`;
    const audio = new Audio(audioUrl);
    audio.playbackRate = 1.0; // Strictly normal speaking speed
    state.currentAudio = audio;

    let fellBack = false;
    const fallbackToSpeech = () => {
      if (fellBack || state.playbackToken !== activeToken) return;
      fellBack = true;
      state.currentAudio = null;
      speakWithWebSpeech(phrase, activeToken, onComplete);
    };

    audio.onended = finish;
    audio.onerror = fallbackToSpeech;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (state.playbackToken !== activeToken) return;
        if (err && err.name === 'AbortError') return;
        fallbackToSpeech();
      });
    }
  }

  function handlePhraseSpeakToggle(phraseId) {
    const phrase = state.phraseMap.get(phraseId);
    if (!phrase) return;

    // Clicking the currently speaking phrase stops it
    if (state.speakingPhraseId === phraseId) {
      stopPlayback();
      return;
    }

    // Otherwise stop any ongoing section sequence and play this phrase
    if (state.isPlayingSection) {
      stopPlayback();
    }
    speakPhrase(phrase);
  }

  function startSectionPlayback() {
    if (!state.visiblePhrases.length) return;

    stopPlayback();
    const token = ++state.playbackToken;
    state.isPlayingSection = true;
    state.sectionPlayIndex = 0;

    const queue = [...state.visiblePhrases];

    const playNext = (index) => {
      if (state.playbackToken !== token) return;
      if (index >= queue.length) {
        stopPlayback();
        return;
      }

      state.sectionPlayIndex = index;
      const phrase = queue[index];
      updatePlaySectionButtonUI(index + 1, queue.length);

      // Scroll active card smoothly into view if needed
      const cardEl = dom.phrasesContainer.querySelector(`.phrase-card[data-phrase-id="${phrase.id}"]`);
      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        const topMargin = 86;
        const bottomMargin = window.innerHeight - 40;
        if (rect.top < topMargin || rect.bottom > bottomMargin) {
          cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      speakPhrase(phrase, {
        token,
        onComplete: () => {
          if (state.playbackToken !== token) return;
          state.speakingPhraseId = null;
          updateSpeakingCardUI();
          state.sequenceTimer = setTimeout(() => {
            playNext(index + 1);
          }, 550);
        },
      });
    };

    playNext(0);
  }

  function updateSpeakingCardUI() {
    const activeEls = document.querySelectorAll(
      '.phrase-card.is-speaking, .model-item.is-speaking, .anchor-phrase-box.is-speaking, .math-tile.is-speaking, .math-big-card.is-speaking, .ops-row.is-speaking, .wb-step.is-speaking, .pptx-sentence-row.is-speaking'
    );
    activeEls.forEach((el) => {
      el.classList.remove('is-speaking');
      const btn = el.querySelector('.btn-speak');
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Play English pronunciation');
      }
    });

    if (state.speakingPhraseId) {
      const id = state.speakingPhraseId;
      const targets = document.querySelectorAll(
        `.phrase-card[data-phrase-id="${id}"], .model-item[data-phrase-id="${id}"], .anchor-phrase-box[data-phrase-id="${id}"], .math-tile[data-phrase-id="${id}"], .math-big-card[data-phrase-id="${id}"], .ops-row[data-phrase-id="${id}"], .wb-step[data-phrase-id="${id}"], .pptx-sentence-row[data-phrase-id="${id}"]`
      );
      targets.forEach((target) => {
        target.classList.add('is-speaking');
        const btn = target.querySelector('.btn-speak');
        if (btn) {
          btn.setAttribute('aria-pressed', 'true');
          btn.setAttribute('aria-label', 'Stop pronunciation');
        }
      });
    }
  }

  function updatePlaySectionButtonUI(currentIdx, totalCount) {
    const count = totalCount !== undefined ? totalCount : state.visiblePhrases.length;
    dom.playSectionBtn.disabled = count === 0;

    if (state.isPlayingSection) {
      dom.playSectionBtn.classList.add('is-playing');
      dom.playSectionBtn.setAttribute('aria-pressed', 'true');
      const pos = currentIdx || state.sectionPlayIndex + 1;
      dom.playSectionLabel.textContent = `Stop (${pos} / ${count})`;
    } else {
      dom.playSectionBtn.classList.remove('is-playing');
      dom.playSectionBtn.setAttribute('aria-pressed', 'false');
      if (state.activeView === 'all') {
        dom.playSectionLabel.textContent = 'Listen to All';
      } else if (state.activeView === 'saved') {
        dom.playSectionLabel.textContent = 'Listen to Saved';
      } else {
        dom.playSectionLabel.textContent = 'Listen to Section';
      }
    }
  }

  /* ===========================
     Sidebar Rendering & Navigation
     =========================== */

  function renderSidebarParts() {
    const frag = document.createDocumentFragment();

    state.data.parts.forEach((part) => {
      const group = document.createElement('div');
      group.className = 'part-group';

      const header = document.createElement('div');
      header.className = 'part-header';
      header.innerHTML = `
        <span class="part-tag">Part ${part.number}</span>
        <div class="part-title">${escapeHtml(part.title)}</div>
      `;
      group.appendChild(header);

      part.sections.forEach((sec) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nav-item';
        btn.dataset.view = sec.id;
        btn.innerHTML = `
          <span class="nav-item-main">
            <span class="nav-sec-num">${escapeHtml(sec.number)}</span>
            <span class="nav-item-text">${escapeHtml(sec.title)}</span>
          </span>
          <span class="nav-badge">${sec.phraseCount}</span>
        `;
        group.appendChild(btn);
      });

      frag.appendChild(group);
    });

    dom.partsNavContainer.innerHTML = '';
    dom.partsNavContainer.appendChild(frag);
    dom.allCountBadge.textContent = String(state.allPhrases.length);
    updateSavedBadge();
  }

  function updateSavedBadge() {
    dom.savedCountBadge.textContent = String(state.savedIds.size);
  }

  function updateActiveNavHighlight() {
    const items = dom.sidebarNav.querySelectorAll('.nav-item');
    items.forEach((item) => {
      const isActive = item.dataset.view === state.activeView;
      item.classList.toggle('active', isActive);
      if (isActive) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function selectView(viewId) {
    if (state.activeView !== viewId) {
      stopPlayback();
      const decks = window.CLASSTALK_ACADEMIC_DECKS || {};
      if (decks[viewId]) {
        state.lesson.deckId = viewId;
        state.lesson.slideIndex = 0;
        state.lesson.exampleIndex = 0;
        state.lesson.revealedAdj = {};
        state.lesson.revealedMath = {};
        state.lesson.equationIndex = 0;
        state.lesson.equationStep = 0;
      }
    }
    state.activeView = viewId;
    updateActiveNavHighlight();
    renderMainView();
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===========================
     Main Content Rendering
     =========================== */

  function matchesQuery(phrase, queryLower) {
    if (!queryLower) return true;
    return (
      phrase.en.toLowerCase().includes(queryLower) ||
      phrase.idText.toLowerCase().includes(queryLower) ||
      phrase.subsection.toLowerCase().includes(queryLower) ||
      phrase.sectionTitle.toLowerCase().includes(queryLower)
    );
  }

  function getFilteredGroups() {
    const queryLower = state.searchQuery.trim().toLowerCase();
    const groups = [];
    const visiblePhrases = [];

    if (state.activeView === 'all' || state.activeView === 'saved') {
      const onlySaved = state.activeView === 'saved';

      state.data.parts.forEach((part) => {
        part.sections.forEach((sec) => {
          sec.subsections.forEach((sub) => {
            const matched = sub.phrases.filter((p) => {
              if (onlySaved && !state.savedIds.has(p.id)) return false;
              return matchesQuery(p, queryLower);
            });
            if (matched.length) {
              groups.push({
                id: sub.id,
                title: sub.title,
                sectionTag: `${sec.number} ${sec.title}`,
                showSectionTag: true,
                phrases: matched,
              });
              visiblePhrases.push(...matched);
            }
          });
        });
      });

      // Also include saved Academic English items in Saved / Bookmarks view
      if (onlySaved && Array.isArray(state.data.academicModules)) {
        state.data.academicModules.forEach((mod) => {
          mod.subsections.forEach((sub) => {
            const matched = sub.phrases.filter((p) => state.savedIds.has(p.id) && matchesQuery(p, queryLower));
            if (matched.length) {
              groups.push({
                id: sub.id,
                title: sub.title,
                sectionTag: mod.title,
                showSectionTag: true,
                phrases: matched,
              });
              visiblePhrases.push(...matched);
            }
          });
        });
      }
    } else if (state.academicMap.has(state.activeView)) {
      const mod = state.academicMap.get(state.activeView);
      mod.subsections.forEach((sub) => {
        const matched = sub.phrases.filter((p) => matchesQuery(p, queryLower));
        if (matched.length) {
          groups.push({
            id: sub.id,
            title: sub.title,
            sectionTag: mod.title,
            showSectionTag: false,
            phrases: matched,
          });
          visiblePhrases.push(...matched);
        }
      });
    } else {
      const sec = state.sectionMap.get(state.activeView);
      if (sec) {
        sec.subsections.forEach((sub) => {
          const matched = sub.phrases.filter((p) => matchesQuery(p, queryLower));
          if (matched.length) {
            groups.push({
              id: sub.id,
              title: sub.title,
              sectionTag: `${sec.number} ${sec.title}`,
              showSectionTag: false,
              phrases: matched,
            });
            visiblePhrases.push(...matched);
          }
        });
      }
    }

    return { groups, visiblePhrases };
  }

  function parseSubsectionBadges(rawTitle) {
    const title = rawTitle
      .replace(/\s*\(New\s*[—–-]\s*Indonesian Context\)/gi, '')
      .replace(/\s*\(Cultural\)/gi, '')
      .replace(/\s*\(New\)/gi, '')
      .trim();

    return { title, badges: [] };
  }

  function renderMainView() {
    if (state.activeView === 'practice') {
      dom.sectionHero.hidden = true;
      dom.phrasesContainer.hidden = true;
      dom.academicLesson.hidden = true;
      dom.practiceStudio.hidden = false;
      if (!state.practice.deck.length) {
        buildPracticeDeck();
      }
      renderPracticeStudio();
      return;
    }

    const decks = window.CLASSTALK_ACADEMIC_DECKS || {};
    if (decks[state.activeView]) {
      dom.sectionHero.hidden = true;
      dom.phrasesContainer.hidden = true;
      dom.practiceStudio.hidden = true;
      dom.academicLesson.hidden = false;
      state.lesson.deckId = state.activeView;
      renderAcademicDeck();
      return;
    }

    dom.sectionHero.hidden = false;
    dom.phrasesContainer.hidden = false;
    dom.practiceStudio.hidden = true;
    dom.academicLesson.hidden = true;

    const { groups, visiblePhrases } = getFilteredGroups();
    state.visiblePhrases = visiblePhrases;
    const query = state.searchQuery.trim();

    // Update Hero Header
    if (state.activeView === 'all') {
      dom.sectionKicker.hidden = true;
      dom.sectionKicker.textContent = '';
      dom.sectionTitle.hidden = true;
      dom.sectionTitle.textContent = '';
      dom.sectionDescription.textContent =
        'All 18 sections across 3 parts. Click any English expression or speaker icon to hear pronunciation.';
    } else if (state.activeView === 'saved') {
      dom.sectionKicker.hidden = false;
      dom.sectionKicker.textContent = 'Personal Collection';
      dom.sectionTitle.hidden = false;
      dom.sectionTitle.textContent = 'Saved / Bookmarks';
      dom.sectionDescription.textContent =
        'Your bookmarked classroom expressions, saved automatically in this browser for quick practice.';
    } else if (state.academicMap.has(state.activeView)) {
      const mod = state.academicMap.get(state.activeView);
      dom.sectionKicker.hidden = false;
      dom.sectionKicker.textContent = mod.category || 'Academic English';
      dom.sectionTitle.hidden = false;
      dom.sectionTitle.textContent = mod.title;
      dom.sectionDescription.textContent = mod.description || '';
    } else {
      const sec = state.sectionMap.get(state.activeView);
      if (sec) {
        dom.sectionKicker.hidden = false;
        dom.sectionKicker.textContent = `Part ${sec.partNumber} • ${sec.partTitle}`;
        dom.sectionTitle.hidden = false;
        dom.sectionTitle.textContent = `${sec.number} ${sec.title}`;
        const partObj = state.data.parts.find((p) => p.id === sec.partId);
        dom.sectionDescription.textContent = partObj ? partObj.description : '';
      }
    }

    // Update count pill & search hint
    const phraseWord = visiblePhrases.length === 1 ? 'expression' : 'expressions';
    dom.visibleCountPill.textContent = `${visiblePhrases.length} ${phraseWord}`;

    if (query) {
      dom.searchScopeHint.hidden = false;
      dom.searchScopeHint.textContent = `Filtered by "${query}"`;
    } else {
      dom.searchScopeHint.hidden = true;
      dom.searchScopeHint.textContent = '';
    }

    // Update Subsection Jump Pills (only when viewing a specific section with 2+ subsections)
    if (state.activeView !== 'all' && state.activeView !== 'saved' && groups.length > 1) {
      dom.subsectionPills.hidden = false;
      dom.subsectionPills.innerHTML = groups
        .map((g) => {
          const parsed = parseSubsectionBadges(g.title);
          return `<a class="subsection-pill" href="#sub-${escapeAttr(g.id)}">${escapeHtml(parsed.title)}</a>`;
        })
        .join('');
    } else {
      dom.subsectionPills.hidden = true;
      dom.subsectionPills.innerHTML = '';
    }

    updatePlaySectionButtonUI();

    // Render Empty State if needed
    if (!groups.length) {
      renderEmptyState(query);
      return;
    }

    // Render Grouped Cards
    const frag = document.createDocumentFragment();
    groups.forEach((group) => {
      const block = document.createElement('section');
      block.className = 'subsection-block';
      block.id = `sub-${group.id}`;

      const parsed = parseSubsectionBadges(group.title);
      const badgesHtml = parsed.badges
        .map((b) => `<span class="tag-badge tag-badge--${b.type}">${escapeHtml(b.label)}</span>`)
        .join('');

      const sectionTagHtml = group.showSectionTag
        ? `<span class="subsection-section-tag">${escapeHtml(group.sectionTag)}</span>`
        : '';

      const header = document.createElement('div');
      header.className = 'subsection-header';
      header.innerHTML = `
        <div class="subsection-heading-wrap">
          ${sectionTagHtml}
          <h2 class="subsection-title">${highlightText(parsed.title, query)}</h2>
          ${badgesHtml}
        </div>
        <span class="subsection-count">${group.phrases.length} ${group.phrases.length === 1 ? 'phrase' : 'phrases'}</span>
      `;
      block.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'phrase-grid';

      group.phrases.forEach((phrase) => {
        grid.appendChild(createPhraseCard(phrase, query));
      });

      block.appendChild(grid);
      frag.appendChild(block);
    });

    dom.phrasesContainer.innerHTML = '';
    dom.phrasesContainer.appendChild(frag);
    updateSpeakingCardUI();
  }

  function createPhraseCard(phrase, query) {
    const isSaved = state.savedIds.has(phrase.id);
    const isSpeaking = state.speakingPhraseId === phrase.id;

    const card = document.createElement('article');
    card.className = `phrase-card${isSpeaking ? ' is-speaking' : ''}`;
    card.dataset.phraseId = phrase.id;

    card.innerHTML = `
      <button
        type="button"
        class="btn-speak"
        data-action="speak"
        data-phrase-id="${escapeAttr(phrase.id)}"
        aria-label="${isSpeaking ? 'Stop pronunciation' : 'Play English pronunciation'}"
        aria-pressed="${isSpeaking ? 'true' : 'false'}"
        title="Listen to pronunciation"
      >
        <svg class="speaker-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor"></polygon>
          <path class="wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          <path class="wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        </svg>
      </button>

      <div class="phrase-body">
        <button
          type="button"
          class="phrase-en-btn"
          data-action="speak"
          data-phrase-id="${escapeAttr(phrase.id)}"
        >${highlightText(phrase.en, query)}</button>
        <p class="phrase-id">${highlightText(phrase.idText, query)}</p>
        <div class="phrase-meta-row">
          <span class="phrase-speaking-pill">
            <span class="speaking-dot" aria-hidden="true"></span>
            Speaking...
          </span>
        </div>
      </div>

      <div class="phrase-actions">
        <button
          type="button"
          class="btn-card-action btn-bookmark${isSaved ? ' is-saved' : ''}"
          data-action="bookmark"
          data-phrase-id="${escapeAttr(phrase.id)}"
          aria-label="${isSaved ? 'Remove from saved bookmarks' : 'Save to bookmarks'}"
          aria-pressed="${isSaved ? 'true' : 'false'}"
          title="${isSaved ? 'Remove bookmark' : 'Save expression'}"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>

        <button
          type="button"
          class="btn-card-action btn-copy"
          data-action="copy"
          data-phrase-id="${escapeAttr(phrase.id)}"
          aria-label="Copy English expression"
          title="Copy English expression"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
      </div>
    `;

    return card;
  }

  function renderEmptyState(query) {
    let title = 'No matching expressions found';
    let message = `No expressions matched "${escapeHtml(query)}" in this view. Try another keyword or browse all sections.`;
    let actionHtml = `<button type="button" class="btn-secondary" id="emptyResetBtn">Clear search</button>`;

    if (state.activeView === 'saved' && !query) {
      title = 'No saved expressions yet';
      message = 'Click the bookmark icon on any expression card to save your favourite classroom phrases here for quick access.';
      actionHtml = `<button type="button" class="btn-secondary" id="emptyBrowseAllBtn">Browse All Expressions</button>`;
    }

    dom.phrasesContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
        <h3>${title}</h3>
        <p>${message}</p>
        ${actionHtml}
      </div>
    `;

    const resetBtn = document.getElementById('emptyResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        dom.searchInput.value = '';
        state.searchQuery = '';
        dom.clearSearchBtn.hidden = true;
        renderMainView();
        dom.searchInput.focus();
      });
    }

    const browseBtn = document.getElementById('emptyBrowseAllBtn');
    if (browseBtn) {
      browseBtn.addEventListener('click', () => selectView('all'));
    }
  }

  /* ===========================
     Practice & Flashcards Studio
     =========================== */

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function makeStarterHint(sentence) {
    const words = sentence.split(/\s+/).filter(Boolean);
    const take = words.length <= 4 ? 2 : 3;
    return words.slice(0, take).join(' ').replace(/[,:;—-]+$/, '') + '...';
  }

  function buildPracticeDeck() {
    stopPlayback();
    const p = state.practice;
    p.index = 0;
    p.flipped = false;
    p.showHints = false;
    p.showAllModels = false;
    p.confidentCount = 0;
    p.reviewCount = 0;
    p.completed = false;

    const prompts = window.CLASSTALK_PRACTICE_PROMPTS || {};

    if (p.mode === 'simulator') {
      const stages = window.CLASSTALK_SIMULATOR_STAGES || [];
      p.deck = stages
        .map((stage) => {
          const validSubs = stage.subIds
            .map((id) => state.subsectionMap.get(id))
            .filter(Boolean);
          if (!validSubs.length) return null;
          const chosen = validSubs[Math.floor(Math.random() * validSubs.length)];
          return {
            type: 'simulator',
            stageStep: stage.step,
            stageLabel: stage.label,
            sub: chosen,
            prompt:
              prompts[chosen.id] ||
              `What would you say in this classroom moment (${parseSubsectionBadges(chosen.title).title})?`,
            models: chosen.phrases,
          };
        })
        .filter(Boolean);
      return;
    }

    const filteredSubs = state.allSubsections.filter((sub) => {
      if (p.partFilter === 'all') {
        if (sub.isAcademic) return false; // Keep default Practice deck focused on Phrasebook
      } else if (p.partFilter === 'acad-math') {
        if (sub.sectionId !== 'acad-math') return false;
      } else if (sub.partId !== p.partFilter) {
        return false;
      }
      if (p.mode === 'paraphrase' && sub.phrases.length < 3) return false;
      return sub.phrases.length > 0;
    });

    const shuffledSubs = shuffleArray(filteredSubs);

    if (p.mode === 'situations') {
      p.deck = shuffledSubs.map((sub) => ({
        type: 'situations',
        sub,
        prompt:
          prompts[sub.id] ||
          `What would you say in this classroom moment (${parseSubsectionBadges(sub.title).title})?`,
        models: sub.phrases,
      }));
    } else if (p.mode === 'paraphrase') {
      p.deck = shuffledSubs.map((sub) => {
        const anchorIdx = Math.floor(Math.random() * sub.phrases.length);
        const anchor = sub.phrases[anchorIdx];
        const alternatives = sub.phrases.filter((_, i) => i !== anchorIdx);
        return {
          type: 'paraphrase',
          sub,
          anchor,
          models: alternatives,
        };
      });
    }
  }

  function renderPracticeStudio() {
    const p = state.practice;
    const card = p.deck[p.index];

    const tabsHtml = `
      <div class="practice-tabs" role="tablist" aria-label="Practice modes">
        <button type="button" class="practice-tab${p.mode === 'situations' ? ' is-active' : ''}" data-practice-mode="situations" role="tab" aria-selected="${p.mode === 'situations'}">
          <span class="practice-tab-title">What Would You Say?</span>
          <span class="practice-tab-sub">Situation flashcards &amp; model options</span>
        </button>
        <button type="button" class="practice-tab${p.mode === 'paraphrase' ? ' is-active' : ''}" data-practice-mode="paraphrase" role="tab" aria-selected="${p.mode === 'paraphrase'}">
          <span class="practice-tab-title">Say It Another Way</span>
          <span class="practice-tab-sub">Expand beyond your usual phrases</span>
        </button>
        <button type="button" class="practice-tab${p.mode === 'simulator' ? ' is-active' : ''}" data-practice-mode="simulator" role="tab" aria-selected="${p.mode === 'simulator'}">
          <span class="practice-tab-title">5-Minute Lesson Simulator</span>
          <span class="practice-tab-sub">5-step real classroom run</span>
        </button>
      </div>
    `;

    const filterHtml =
      p.mode !== 'simulator'
        ? `
          <select class="practice-select" id="practicePartFilter" aria-label="Filter practice topics by part">
            <option value="all"${p.partFilter === 'all' ? ' selected' : ''}>Phrasebook (All Parts 1–3)</option>
            <option value="part-1"${p.partFilter === 'part-1' ? ' selected' : ''}>Part 1: The Learning Session</option>
            <option value="part-2"${p.partFilter === 'part-2' ? ' selected' : ''}>Part 2: Specific Teaching Contexts</option>
            <option value="part-3"${p.partFilter === 'part-3' ? ' selected' : ''}>Part 3: Outside the Classroom</option>
            <option value="acad-math"${p.partFilter === 'acad-math' ? ' selected' : ''}>Academic English: Mathematics</option>
          </select>
          <button type="button" class="practice-btn-ghost" data-practice-action="shuffle">Shuffle Deck</button>
        `
        : `
          <button type="button" class="practice-btn-ghost" data-practice-action="shuffle">New 5-Step Lesson</button>
        `;

    const progressLabel = p.completed
      ? `Completed (${p.deck.length} / ${p.deck.length})`
      : `Card ${Math.min(p.index + 1, p.deck.length)} of ${p.deck.length}`;

    const toolbarHtml = `
      <div class="practice-toolbar">
        <div class="practice-toolbar-left">${filterHtml}</div>
        <div class="practice-toolbar-right">
          <span class="practice-progress-text">${progressLabel}</span>
          <span class="practice-score-pill">Confident: ${p.confidentCount}</span>
          <span class="practice-score-pill practice-score-pill--review">Review: ${p.reviewCount}</span>
        </div>
      </div>
    `;

    let stepperHtml = '';
    if (p.mode === 'simulator') {
      const stages = window.CLASSTALK_SIMULATOR_STAGES || [];
      stepperHtml = `
        <div class="sim-stepper">
          ${stages
            .map((st, idx) => {
              const cls = p.completed || idx < p.index ? ' is-done' : idx === p.index ? ' is-current' : '';
              return `
                <div class="sim-step${cls}">
                  <span class="sim-step-num">${p.completed || idx < p.index ? '✓' : st.step}</span>
                  <span>${escapeHtml(st.label)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    let bodyHtml = '';
    if (p.completed || !card) {
      const summaryHeading =
        p.mode === 'simulator' ? '5-Minute Lesson Complete!' : 'Practice Deck Complete!';
      const summaryText = `You practiced ${p.deck.length} classroom scenarios — marked ${p.confidentCount} as Confident and ${p.reviewCount} for extra review.`;
      bodyHtml = `
        <div class="practice-summary-card">
          <h2>${summaryHeading}</h2>
          <p>${summaryText}</p>
          <button type="button" class="btn-practice-primary" data-practice-action="shuffle">
            ${p.mode === 'simulator' ? 'Run a New 5-Step Simulation' : 'Practice Again (Shuffled)'}
          </button>
        </div>
      `;
    } else {
      const cleanSubTitle = parseSubsectionBadges(card.sub.title).title;
      const contextLabel = card.sub.isAcademic
        ? `${card.sub.sectionTitle} • ${cleanSubTitle}`
        : `${card.sub.sectionNumber} ${card.sub.sectionTitle} • ${cleanSubTitle}`;
      const starterHints = card.models.slice(0, 3).map((m) => makeStarterHint(m.en));

      const hintsHtml = p.showHints
        ? `
          <div class="hints-box">
            <div class="hints-label">Starter Hints</div>
            <div class="hints-list">
              ${starterHints.map((h) => `<span class="hint-chip">"${escapeHtml(h)}"</span>`).join('')}
            </div>
          </div>
        `
        : '';

      if (!p.flipped) {
        if (card.type === 'paraphrase') {
          const isSpeakingAnchor = state.speakingPhraseId === card.anchor.id;
          bodyHtml = `
            <div class="flashcard">
              <div class="flashcard-meta">
                <span class="flashcard-context">${escapeHtml(contextLabel)}</span>
                <span class="flashcard-side-badge">Paraphrase Challenge</span>
              </div>
              <h2 class="flashcard-prompt">How else could you express this idea in class?</h2>
              <p class="flashcard-subprompt">Say 1–2 alternative phrasings out loud (warmer, calmer, or more varied), then reveal model options.</p>

              <div class="anchor-phrase-box${isSpeakingAnchor ? ' is-speaking' : ''}" data-phrase-id="${escapeAttr(card.anchor.id)}">
                <button type="button" class="btn-speak" data-practice-speak="${escapeAttr(card.anchor.id)}" aria-label="Play English pronunciation">
                  <svg class="speaker-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor"></polygon>
                    <path class="wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    <path class="wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                  </svg>
                </button>
                <div>
                  <p class="anchor-phrase-en">"${escapeHtml(card.anchor.en)}"</p>
                  <p class="anchor-phrase-id">${escapeHtml(card.anchor.idText)}</p>
                </div>
              </div>

              ${hintsHtml}

              <div class="flashcard-actions">
                <div class="flashcard-actions-group">
                  <button type="button" class="practice-btn-ghost" data-practice-action="toggle-hints">
                    ${p.showHints ? 'Hide Starter Hints' : 'Show Starter Hints'}
                  </button>
                  <button type="button" class="practice-btn-ghost" data-practice-action="skip">Skip</button>
                </div>
                <button type="button" class="btn-practice-primary" data-practice-action="flip">
                  Reveal ${card.models.length} Alternatives
                </button>
              </div>
            </div>
          `;
        } else {
          const badgeText =
            card.type === 'simulator' ? `Step ${card.stageStep} of 5 • ${card.stageLabel}` : 'Situation Prompt';
          bodyHtml = `
            <div class="flashcard">
              <div class="flashcard-meta">
                <span class="flashcard-context">${escapeHtml(contextLabel)}</span>
                <span class="flashcard-side-badge">${escapeHtml(badgeText)}</span>
              </div>
              <h2 class="flashcard-prompt">${escapeHtml(card.prompt)}</h2>
              <p class="flashcard-subprompt">Pause and say 1–2 possibilities out loud before flipping the card to compare.</p>

              ${hintsHtml}

              <div class="flashcard-actions">
                <div class="flashcard-actions-group">
                  <button type="button" class="practice-btn-ghost" data-practice-action="toggle-hints">
                    ${p.showHints ? 'Hide Starter Hints' : 'Show Starter Hints'}
                  </button>
                  <button type="button" class="practice-btn-ghost" data-practice-action="skip">Skip</button>
                </div>
                <button type="button" class="btn-practice-primary" data-practice-action="flip">
                  Flip Card &mdash; See Model Expressions
                </button>
              </div>
            </div>
          `;
        }
      } else {
        // Back of card: Model Expressions + Audio
        const maxDefault = 5;
        const shownModels = p.showAllModels ? card.models : card.models.slice(0, maxDefault);
        const hiddenCount = card.models.length - shownModels.length;

        const modelsHtml = shownModels
          .map((m) => {
            const isSpeaking = state.speakingPhraseId === m.id;
            return `
              <div class="model-item${isSpeaking ? ' is-speaking' : ''}" data-phrase-id="${escapeAttr(m.id)}">
                <button type="button" class="btn-speak" data-practice-speak="${escapeAttr(m.id)}" aria-label="Play English pronunciation">
                  <svg class="speaker-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor"></polygon>
                    <path class="wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    <path class="wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                  </svg>
                </button>
                <div class="phrase-body">
                  <button type="button" class="model-item-en" data-practice-speak="${escapeAttr(m.id)}">${escapeHtml(m.en)}</button>
                  <p class="model-item-id">${escapeHtml(m.idText)}</p>
                </div>
              </div>
            `;
          })
          .join('');

        const showMoreHtml =
          hiddenCount > 0
            ? `<button type="button" class="practice-btn-ghost" data-practice-action="show-all-models">Show ${hiddenCount} more</button>`
            : '';

        bodyHtml = `
          <div class="flashcard is-flipped">
            <div class="flashcard-meta">
              <span class="flashcard-context">${escapeHtml(contextLabel)}</span>
              <span class="flashcard-side-badge">Model Expressions</span>
            </div>

            <div class="model-list-header">
              <h3 class="model-list-title">${card.type === 'paraphrase' ? 'Other Ways to Say It' : 'Possible Ways to Say It'}</h3>
              ${showMoreHtml}
            </div>

            <div class="model-list">${modelsHtml}</div>

            <div class="flashcard-actions">
              <button type="button" class="practice-btn-ghost" data-practice-action="unflip">Back to Prompt</button>
              <div class="flashcard-actions-group">
                <button type="button" class="btn-practice-again" data-practice-action="review">Practice Again</button>
                <button type="button" class="btn-practice-confident" data-practice-action="confident">Confident &#10003;</button>
              </div>
            </div>
          </div>
        `;
      }
    }

    dom.practiceStudio.innerHTML = tabsHtml + toolbarHtml + stepperHtml + bodyHtml;
  }

  function advancePracticeCard(requeueCurrent) {
    stopPlayback();
    const p = state.practice;
    if (requeueCurrent && p.mode !== 'simulator' && p.deck[p.index]) {
      const currentCard = p.deck[p.index];
      const insertAt = Math.min(p.index + 4, p.deck.length);
      p.deck.splice(insertAt, 0, currentCard);
    }

    p.flipped = false;
    p.showHints = false;
    p.showAllModels = false;

    if (p.index + 1 >= p.deck.length) {
      p.completed = true;
    } else {
      p.index += 1;
    }
    renderPracticeStudio();
  }

  /* ===========================
     Academic English Slide Deck Renderer
     =========================== */

  function slideGeoMotifSvg(isCover) {
    if (isCover) {
      return `
        <svg class="slide-geo-motif slide-geo-motif--cover" viewBox="0 0 340 280" fill="none" aria-hidden="true">
          <!-- Subtle architectural STEM grid lines -->
          <g stroke="#d8e5ee" stroke-width="1" opacity="0.7">
            <line x1="60" y1="0" x2="60" y2="280" />
            <line x1="130" y1="0" x2="130" y2="280" />
            <line x1="200" y1="0" x2="200" y2="280" />
            <line x1="270" y1="0" x2="270" y2="280" />
            <line x1="20" y1="70" x2="340" y2="70" />
            <line x1="20" y1="140" x2="340" y2="140" />
            <line x1="20" y1="210" x2="340" y2="210" />
            <line x1="130" y1="140" x2="200" y2="210" />
            <line x1="200" y1="140" x2="130" y2="210" />
          </g>
          <!-- Full Bauhaus cover motif -->
          <path d="M130 0 A70 70 0 0 1 200 70" stroke="#cbe4f2" stroke-width="1.5" />
          <path d="M200 70 A70 70 0 0 0 130 140 A70 70 0 0 0 200 70" stroke="#cbe4f2" stroke-width="1.5" />
          <path d="M200 0 L200 70 L270 70 A70 70 0 0 0 200 0 Z" fill="#20719c" />
          <path d="M270 0 A70 70 0 0 0 340 70" stroke="#d95f2b" stroke-width="2" />
          <rect x="200" y="70" width="70" height="70" fill="#20719c" />
          <path d="M200 70 L270 70 L270 140 A70 70 0 0 1 200 70 Z" fill="#0c354d" />
          <path d="M270 70 L340 70 L340 140 A70 70 0 0 1 270 70 Z" fill="#b8296b" opacity="0.88" />
          <rect x="200" y="140" width="70" height="70" fill="#cbe4f2" />
          <path d="M270 140 L340 140 L340 210 A70 70 0 0 0 270 140 Z" fill="#d95f2b" opacity="0.88" />
        </svg>
      `;
    }

    // Minimal horizontal top-right accent strip with fading grid lines for content slides
    return `
      <svg class="slide-geo-motif slide-geo-motif--content" viewBox="0 0 420 88" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="gridFadeLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#d8e5ee" stop-opacity="0" />
            <stop offset="55%" stop-color="#d8e5ee" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#d8e5ee" stop-opacity="0.9" />
          </linearGradient>
          <linearGradient id="gridFadeDown" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d8e5ee" stop-opacity="0.8" />
            <stop offset="100%" stop-color="#d8e5ee" stop-opacity="0" />
          </linearGradient>
        </defs>
        <!-- Fading horizontal & vertical guide lines -->
        <line x1="0" y1="44" x2="420" y2="44" stroke="url(#gridFadeLeft)" stroke-width="1" />
        <line x1="80" y1="84" x2="420" y2="84" stroke="url(#gridFadeLeft)" stroke-width="1" opacity="0.55" />
        <line x1="200" y1="0" x2="200" y2="88" stroke="url(#gridFadeDown)" stroke-width="1" />
        <line x1="256" y1="0" x2="256" y2="88" stroke="url(#gridFadeDown)" stroke-width="1" />
        <line x1="312" y1="0" x2="312" y2="88" stroke="url(#gridFadeDown)" stroke-width="1" />
        <line x1="368" y1="0" x2="368" y2="88" stroke="url(#gridFadeDown)" stroke-width="1" />
        <!-- Minimal single-row horizontal geometric accents -->
        <path d="M256 0 A44 44 0 0 0 300 44" stroke="#cbe4f2" stroke-width="1.5" />
        <rect x="312" y="0" width="56" height="44" fill="#cbe4f2" opacity="0.65" />
        <path d="M312 0 L368 0 L368 44 A44 44 0 0 1 324 0 Z" fill="#20719c" />
        <path d="M368 0 L420 0 L420 44 A44 44 0 0 1 376 0 Z" fill="#b8296b" opacity="0.88" />
        <path d="M376 44 L420 44 L420 68 A24 24 0 0 0 396 44 Z" fill="#d95f2b" opacity="0.85" />
      </svg>
    `;
  }

  function renderAcademicDeck() {
    const decks = window.CLASSTALK_ACADEMIC_DECKS || {};
    const deck = decks[state.lesson.deckId];
    if (!deck || !deck.slides || !deck.slides.length) return;

    const idx = Math.min(Math.max(state.lesson.slideIndex, 0), deck.slides.length - 1);
    const slide = deck.slides[idx];

    const navHtml = `
      <nav class="lesson-nav-dock" role="tablist" aria-label="${escapeAttr(deck.name)} slide navigation">
        <span class="lesson-nav-dock-label">Slides</span>
        <div class="lesson-nav-bar">
          ${deck.slides
            .map(
              (s, i) => `
            <button type="button" class="lesson-slide-tab${i === idx ? ' is-active' : ''}" data-lesson-slide="${i}" role="tab" aria-selected="${i === idx}" title="Slide ${s.num}: ${escapeAttr(s.short)}">
              <span class="lesson-tab-num">${s.num}</span>
              <span class="lesson-tab-label">${escapeHtml(s.short)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </nav>
    `;

    const slideBody = slide.render(state.lesson, {
      phraseMap: state.phraseMap,
      speakingPhraseId: state.speakingPhraseId,
    });

    const headerHtml = slide.isCover
      ? ''
      : `
        <div class="slide-header">
          <div>
            <span class="slide-kicker">${escapeHtml(deck.kicker)} &bull; ${escapeHtml(deck.name)}</span>
            <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
            <p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>
          </div>
        </div>
      `;

    const slideCardHtml = `
      <div class="slide-deck-card${slide.isCover ? ' slide-deck-card--cover' : ' slide-deck-card--content'}">
        ${slideGeoMotifSvg(Boolean(slide.isCover))}
        ${headerHtml}
        <div class="slide-body-stage${slide.isCover ? '' : ' slide-body-stage--top'}">
          ${slideBody}
        </div>
        <div class="slide-bottom-rule" aria-hidden="true">
          <div class="slide-bottom-rule-main"></div>
          <div class="slide-bottom-rule-accent"></div>
        </div>
        <div class="slide-footer">
          <button type="button" class="slide-nav-btn" data-lesson-step="-1"${idx === 0 ? ' disabled' : ''}>
            &larr; Previous
          </button>
          <span class="slide-counter">Slide ${slide.num} / ${deck.slides.length}</span>
          <button type="button" class="slide-nav-btn slide-nav-btn--next" data-lesson-step="1"${idx === deck.slides.length - 1 ? ' disabled' : ''}>
            Next &rarr;
          </button>
        </div>
      </div>
    `;

    // Render slide card first, then stylized slide navigation dock underneath
    dom.academicLesson.innerHTML = slideCardHtml + navHtml;
  }

  /* ===========================
     Card Actions (Bookmark & Copy)
     =========================== */

  function toggleBookmark(phraseId, btnEl) {
    if (state.savedIds.has(phraseId)) {
      state.savedIds.delete(phraseId);
      showToast('Removed from Saved / Bookmarks');
    } else {
      state.savedIds.add(phraseId);
      showToast('Saved to Bookmarks');
    }

    persistSavedIds();
    updateSavedBadge();

    if (state.activeView === 'saved') {
      renderMainView();
    } else if (btnEl) {
      const isSaved = state.savedIds.has(phraseId);
      btnEl.classList.toggle('is-saved', isSaved);
      btnEl.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
      btnEl.setAttribute('aria-label', isSaved ? 'Remove from saved bookmarks' : 'Save to bookmarks');
      btnEl.title = isSaved ? 'Remove bookmark' : 'Save expression';
    }
  }

  async function copyPhrase(phraseId, btnEl) {
    const phrase = state.phraseMap.get(phraseId);
    if (!phrase) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(phrase.en);
      } else {
        const ta = document.createElement('textarea');
        ta.value = phrase.en;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (btnEl) {
        btnEl.classList.add('is-copied');
        setTimeout(() => btnEl.classList.remove('is-copied'), 1200);
      }
      showToast('Copied English expression');
    } catch (_) {
      showToast('Could not copy to clipboard');
    }
  }

  /* ===========================
     Mobile Drawer Controls
     =========================== */

  function openMobileSidebar() {
    dom.sidebar.classList.add('is-open');
    dom.sidebarOverlay.classList.add('is-visible');
    dom.openSidebarBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('is-open');
    dom.sidebarOverlay.classList.remove('is-visible');
    dom.openSidebarBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* ===========================
     Utilities
     =========================== */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const regex = new RegExp(`(${escapeRegExp(escapeHtml(query))})`, 'gi');
    return safe.replace(regex, '<mark class="search-hl">$1</mark>');
  }

  function showToast(message) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    state.toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2000);
  }

  /* ===========================
     Event Binding
     =========================== */

  function bindEvents() {
    // Sidebar navigation (event delegation)
    dom.sidebarNav.addEventListener('click', (e) => {
      const navItem = e.target.closest('.nav-item');
      if (!navItem) return;
      const viewId = navItem.dataset.view;
      if (viewId) selectView(viewId);
    });

    dom.brandHomeLink.addEventListener('click', (e) => {
      e.preventDefault();
      selectView('all');
    });

    // Mobile drawer
    dom.openSidebarBtn.addEventListener('click', openMobileSidebar);
    dom.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarOverlay.addEventListener('click', closeMobileSidebar);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.sidebar.classList.contains('is-open')) {
          closeMobileSidebar();
        } else if (state.speakingPhraseId || state.isPlayingSection) {
          stopPlayback();
        }
      } else if (
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
        !dom.academicLesson.hidden &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'SELECT'
      ) {
        const decks = window.CLASSTALK_ACADEMIC_DECKS || {};
        const deck = decks[state.lesson.deckId];
        if (!deck) return;
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = state.lesson.slideIndex + delta;
        if (nextIdx >= 0 && nextIdx < deck.slides.length) {
          stopPlayback();
          state.lesson.slideIndex = nextIdx;
          renderAcademicDeck();
        }
      }
    });

    // Search input
    dom.searchInput.addEventListener('input', () => {
      state.searchQuery = dom.searchInput.value;
      dom.clearSearchBtn.hidden = state.searchQuery.length === 0;
      if (state.isPlayingSection) {
        stopPlayback();
      }
      renderMainView();
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      dom.searchInput.value = '';
      state.searchQuery = '';
      dom.clearSearchBtn.hidden = true;
      renderMainView();
      dom.searchInput.focus();
    });

    // Voice selector (4 strict options)
    dom.voiceSelect.addEventListener('change', () => {
      const nextVoice = dom.voiceSelect.value;
      if (VOICE_PROFILES[nextVoice]) {
        state.voicePref = nextVoice;
        persistVoicePref();
        updateVoiceTooltip();
        showToast(`Voice set to ${dom.voiceSelect.options[dom.voiceSelect.selectedIndex].text}`);
      }
    });

    // Listen to Section button
    dom.playSectionBtn.addEventListener('click', () => {
      if (state.isPlayingSection) {
        stopPlayback();
      } else {
        startSectionPlayback();
      }
    });

    // Phrase card clicks (delegated)
    dom.phrasesContainer.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const phraseId = actionEl.dataset.phraseId;
      if (!phraseId) return;

      if (action === 'speak') {
        handlePhraseSpeakToggle(phraseId);
      } else if (action === 'bookmark') {
        toggleBookmark(phraseId, actionEl);
      } else if (action === 'copy') {
        copyPhrase(phraseId, actionEl);
      }
    });

    // Practice Studio clicks & filter changes (delegated)
    dom.practiceStudio.addEventListener('click', (e) => {
      const speakBtn = e.target.closest('[data-practice-speak]');
      if (speakBtn) {
        handlePhraseSpeakToggle(speakBtn.dataset.practiceSpeak);
        return;
      }

      const modeBtn = e.target.closest('[data-practice-mode]');
      if (modeBtn) {
        const nextMode = modeBtn.dataset.practiceMode;
        if (nextMode && nextMode !== state.practice.mode) {
          state.practice.mode = nextMode;
          buildPracticeDeck();
          renderPracticeStudio();
        }
        return;
      }

      const actionBtn = e.target.closest('[data-practice-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.practiceAction;
      const p = state.practice;

      if (action === 'shuffle') {
        buildPracticeDeck();
        renderPracticeStudio();
      } else if (action === 'toggle-hints') {
        p.showHints = !p.showHints;
        renderPracticeStudio();
      } else if (action === 'flip') {
        stopPlayback();
        p.flipped = true;
        renderPracticeStudio();
      } else if (action === 'unflip') {
        stopPlayback();
        p.flipped = false;
        renderPracticeStudio();
      } else if (action === 'show-all-models') {
        p.showAllModels = true;
        renderPracticeStudio();
      } else if (action === 'skip') {
        advancePracticeCard(false);
      } else if (action === 'review') {
        p.reviewCount += 1;
        advancePracticeCard(true);
      } else if (action === 'confident') {
        p.confidentCount += 1;
        advancePracticeCard(false);
      }
    });

    dom.practiceStudio.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'practicePartFilter') {
        state.practice.partFilter = e.target.value;
        buildPracticeDeck();
        renderPracticeStudio();
      }
    });

    // Academic Lesson slide interactions (delegated)
    dom.academicLesson.addEventListener('click', (e) => {
      const equationButton = e.target.closest('[data-equation-index], [data-equation-step]');
      if (equationButton) {
        stopPlayback();
        const { equationIndex, equationStep } = equationButton.dataset;
        if (equationIndex !== undefined) state.lesson.equationIndex = Number(equationIndex);
        state.lesson.equationStep = Number(equationStep ?? 0);
        renderAcademicDeck();
        return;
      }

      const answerButton = e.target.closest('[aria-controls="instructionAnswers"]');
      if (answerButton) {
        const answers = document.getElementById('instructionAnswers');
        answers.hidden = !answers.hidden;
        answerButton.setAttribute('aria-expanded', String(!answers.hidden));
        answerButton.textContent = answers.hidden ? 'Show sample answers' : 'Hide sample answers';
        return;
      }

      const speakBtn = e.target.closest('[data-lesson-speak]');
      if (speakBtn) {
        handlePhraseSpeakToggle(speakBtn.dataset.lessonSpeak);
        return;
      }

      const speakTextBtn = e.target.closest('[data-lesson-speak-text]');
      if (speakTextBtn) {
        const text = speakTextBtn.dataset.lessonSpeakText;
        if (text) {
          stopPlayback();
          const token = ++state.playbackToken;
          const row = speakTextBtn.closest('.pptx-sentence-row');
          row?.classList.add('is-speaking');
          speakWithWebSpeech({ id: 'inline-lesson', en: text }, token, () => {
            row?.classList.remove('is-speaking');
          });
        }
        return;
      }

      const revealBtn = e.target.closest('[data-lesson-reveal-adj]');
      if (revealBtn) {
        const i = Number(revealBtn.dataset.lessonRevealAdj);
        state.lesson.revealedAdj[i] = !state.lesson.revealedAdj[i];
        renderAcademicDeck();
        return;
      }

      const revealMathBtn = e.target.closest('[data-lesson-reveal-math]');
      if (revealMathBtn) {
        const i = Number(revealMathBtn.dataset.lessonRevealMath);
        state.lesson.revealedMath[i] = !state.lesson.revealedMath[i];
        renderAcademicDeck();
        return;
      }

      const slideTab = e.target.closest('[data-lesson-slide]');
      if (slideTab) {
        stopPlayback();
        state.lesson.slideIndex = Number(slideTab.dataset.lessonSlide) || 0;
        renderAcademicDeck();
        return;
      }

      const stepBtn = e.target.closest('[data-lesson-step]');
      if (stepBtn) {
        const decks = window.CLASSTALK_ACADEMIC_DECKS || {};
        const deck = decks[state.lesson.deckId];
        if (!deck) return;
        const delta = Number(stepBtn.dataset.lessonStep) || 0;
        const nextIdx = state.lesson.slideIndex + delta;
        if (nextIdx >= 0 && nextIdx < deck.slides.length) {
          stopPlayback();
          state.lesson.slideIndex = nextIdx;
          renderAcademicDeck();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const exBtn = e.target.closest('[data-lesson-example]');
      if (exBtn) {
        stopPlayback();
        state.lesson.exampleIndex = Number(exBtn.dataset.lessonExample) || 0;
        renderAcademicDeck();
      }
    });

    // Stop speech when leaving page
    window.addEventListener('beforeunload', () => {
      if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
      }
    });
  }

  /* ===========================
     Initialization
     =========================== */

  async function init() {
    cacheDom();
    loadPreferences();
    bindEvents();

    if (isSpeechSupported()) {
      refreshVoices();
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    updateVoiceTooltip();

    try {
      let data = window.CLASSTALK_DATA || null;
      if (!data) {
        const response = await fetch('data/phrases.json');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        data = await response.json();
      }
      state.data = data;

      // Index sections, subsections, and phrases (Phrasebook Parts 1–3)
      data.parts.forEach((part) => {
        part.sections.forEach((sec) => {
          state.sectionMap.set(sec.id, sec);
          sec.subsections.forEach((sub) => {
            const subEntry = {
              id: sub.id,
              title: sub.title,
              isAcademic: false,
              partId: part.id,
              partNumber: part.number,
              partTitle: part.title,
              sectionId: sec.id,
              sectionNumber: sec.number,
              sectionTitle: sec.title,
              phrases: sub.phrases,
            };
            state.allSubsections.push(subEntry);
            state.subsectionMap.set(sub.id, subEntry);
            sub.phrases.forEach((phrase) => {
              state.allPhrases.push(phrase);
              state.phraseMap.set(phrase.id, phrase);
            });
          });
        });
      });

      // Index standalone Academic English modules
      if (Array.isArray(data.academicModules)) {
        data.academicModules.forEach((mod) => {
          state.academicMap.set(mod.id, mod);
          mod.subsections.forEach((sub) => {
            const subEntry = {
              id: sub.id,
              title: sub.title,
              isAcademic: true,
              partId: mod.id,
              partNumber: null,
              partTitle: mod.category || 'Academic English',
              sectionId: mod.id,
              sectionNumber: '',
              sectionTitle: mod.title,
              phrases: sub.phrases,
            };
            state.allSubsections.push(subEntry);
            state.subsectionMap.set(sub.id, subEntry);
            sub.phrases.forEach((phrase) => {
              state.phraseMap.set(phrase.id, phrase);
            });
          });
        });
      }

      renderSidebarParts();
      updateActiveNavHighlight();
      renderMainView();
    } catch (err) {
      dom.phrasesContainer.innerHTML = `
        <div class="empty-state">
          <h3>Could not load phrasebook data</h3>
          <p>Make sure <code>data/phrases.json</code> is present and the app is served over HTTP (e.g. GitHub Pages or a local web server).</p>
        </div>
      `;
      console.error('Failed to load data/phrases.json:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
