(() => {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function speakerSvg(size) {
    const s = size || 17;
    return `
      <svg class="speaker-svg" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor"></polygon>
        <path class="wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        <path class="wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
      </svg>
    `;
  }

  function speakBtnHtml(phraseId, rawText) {
    if (phraseId) {
      return `<button type="button" class="btn-speak btn-speak--sm" data-lesson-speak="${esc(phraseId)}" aria-label="Listen to pronunciation">${speakerSvg(16)}</button>`;
    }
    return `<button type="button" class="btn-speak btn-speak--sm" data-lesson-speak-text="${esc(rawText)}" aria-label="Listen to pronunciation">${speakerSvg(16)}</button>`;
  }

  function splitMathDisplay(enText) {
    if (enText.includes('→')) {
      const [sym, rest] = enText.split('→');
      return { symbol: sym.trim(), spoken: rest.trim() };
    }
    return { symbol: '', spoken: enText };
  }

  function renderBigMathCard(pid, ctx) {
    const ph = ctx.phraseMap.get(pid);
    if (!ph) return '';
    const { symbol, spoken } = splitMathDisplay(ph.en);
    const isSpeaking = ctx.speakingPhraseId === ph.id;
    return `
      <div class="math-big-card${isSpeaking ? ' is-speaking' : ''}" data-phrase-id="${esc(ph.id)}">
        <div class="math-big-card-top">
          <span class="math-big-symbol">${esc(symbol)}</span>
          ${speakBtnHtml(ph.id, null)}
        </div>
        <button type="button" class="math-big-spoken" data-lesson-speak="${esc(ph.id)}">${esc(spoken)}</button>
        <p class="math-big-note">${esc(ph.idText)}</p>
      </div>
    `;
  }

  function renderMathSentenceRow(pid, htmlText, chipLabel, ctx) {
    const ph = ctx.phraseMap.get(pid);
    const isSpeaking = ph && ctx.speakingPhraseId === ph.id;
    return `
      <div class="pptx-sentence-row${isSpeaking ? ' is-speaking' : ''}" data-phrase-id="${esc(pid)}">
        ${speakBtnHtml(pid, null)}
        <div class="pptx-sentence-body">
          <p class="pptx-sentence-text">${htmlText}</p>
        </div>
        ${chipLabel ? `<span class="pptx-subject-chip">${esc(chipLabel)}</span>` : ''}
      </div>
    `;
  }

  /* =========================================================
     MODULE 1: THE LANGUAGE OF DEFINITION (6 Slides)
     ========================================================= */
  const DEFINITION_SLIDES = [
    {
      num: 1,
      short: 'Title',
      isCover: true,
      title: 'The Language of Definition',
      subtitle: 'Building Cognitive Academic Language Proficiency (CALP) for Teachers',
      render: () => `
        <div class="slide-cover-wrap">
          <span class="slide-cover-kicker">Academic English &bull; CALP</span>
          <h1 class="slide-cover-title">The Language of Definition</h1>
          <p class="slide-cover-sub">Clear, structured patterns to define academic terms across every school subject — moving beyond everyday conversation (BICS) into Academic English (CALP).</p>
        </div>
      `,
    },
    {
      num: 2,
      short: 'Overview & CALP',
      title: 'What Is Definition & Why It Matters',
      subtitle: 'Moving from everyday classroom talk (BICS) to academic precision (CALP).',
      render: () => `
        <div class="pptx-two-col" style="margin-bottom: 14px;">
          <div class="pptx-box pptx-box--soft">
            <div class="pptx-box-label">What Is a Definition?</div>
            <p class="pptx-lead">Definitions explain the exact meaning of a word or concept.</p>
            <p class="pptx-body">An academic definition places a term into its <strong>general class</strong> and explains the <strong>specific features</strong> that make it unique.</p>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">BICS vs. CALP</div>
            <div class="pptx-mini-stack">
              <div class="pptx-mini-item">
                <strong class="pptx-blue">BICS</strong> <em>(Everyday Communication)</em>
                <p>Greetings, simple instructions, and classroom management.</p>
              </div>
              <div class="pptx-mini-item">
                <strong class="pptx-magenta">CALP</strong> <em>(Academic Language)</em>
                <p>Explaining concepts, reading textbooks, and academic discussion.</p>
              </div>
            </div>
          </div>
        </div>
        <div class="pptx-pillars-4">
          <div class="pptx-pillar"><strong>1. Foundation</strong><span>Forms the base of comprehension</span></div>
          <div class="pptx-pillar"><strong>2. Academic Tone</strong><span>Models precise CALP English</span></div>
          <div class="pptx-pillar"><strong>3. Clarity</strong><span>Removes ambiguity for learners</span></div>
          <div class="pptx-pillar"><strong>4. Confidence</strong><span>Builds teacher fluency in class</span></div>
        </div>
      `,
    },
    {
      num: 3,
      short: 'Pattern 1',
      title: 'Definition — Pattern 1',
      subtitle: 'The classic academic definition structure used across all subjects.',
      render: () => `
        <div class="pptx-formula-bar">
          <span class="pptx-formula-tag">Formula</span>
          <span class="pptx-formula-text">
            <span class="hl-blue">Term being defined</span> + <span class="hl-crimson">be</span> + <span class="hl-blue">class</span> + <span class="hl-magenta">relative clause</span>
          </span>
        </div>
        <div class="pptx-sentence-list">
          ${[
            {
              plain: 'A stakeholder is a party who has an interest in a company and can either affect or be affected by the business.',
              html: '<span class="hl-blue">A stakeholder</span> <span class="hl-crimson">is</span> <span class="hl-blue">a party</span> <span class="hl-magenta">who has an interest in a company and can either affect or be affected by the business.</span>',
              tag: 'Business',
            },
            {
              plain: 'A firewall is a network security system that monitors and controls incoming and outgoing network traffic.',
              html: '<span class="hl-blue">A firewall</span> <span class="hl-crimson">is</span> <span class="hl-blue">a network security system</span> <span class="hl-magenta">that monitors and controls incoming and outgoing network traffic.</span>',
              tag: 'ICT',
            },
            {
              plain: 'A foul is an action in sports that is against the rules of the game.',
              html: '<span class="hl-blue">A foul</span> <span class="hl-crimson">is</span> <span class="hl-blue">an action in sports</span> <span class="hl-magenta">that is against the rules of the game.</span>',
              tag: 'PE',
            },
            {
              plain: 'A parallelogram is a quadrilateral that has two pairs of parallel sides.',
              html: '<span class="hl-blue">A parallelogram</span> <span class="hl-crimson">is</span> <span class="hl-blue">a quadrilateral</span> <span class="hl-magenta">that has two pairs of parallel sides.</span>',
              tag: 'Math',
            },
          ]
            .map(
              (item) => `
            <div class="pptx-sentence-row">
              ${speakBtnHtml(null, item.plain)}
              <div class="pptx-sentence-body"><p class="pptx-sentence-text">${item.html}</p></div>
              <span class="pptx-subject-chip">${item.tag}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `,
    },
    {
      num: 4,
      short: 'Pattern 2',
      title: 'Definition — Pattern 2',
      subtitle: 'Formal academic definitions using passive voice and modal verbs.',
      render: () => `
        <div class="pptx-formula-bar">
          <span class="pptx-formula-tag">Formula</span>
          <span class="pptx-formula-text">
            <span class="hl-blue">Term being defined</span> + <span class="hl-crimson">be (or modal + be) + defined as</span> + <span class="hl-magenta">explanation</span>
          </span>
        </div>
        <div class="pptx-sentence-list">
          ${[
            {
              plain: "Osmosis is defined as the movement of water molecules from a solution with a high concentration of water molecules to a solution with a lower concentration, through a cell's partially permeable membrane.",
              html: "<span class=\"hl-blue\">Osmosis</span> <span class=\"hl-crimson\">is defined as</span> the movement of water molecules from a solution with a high concentration of water molecules to a solution with a lower concentration, through a cell's partially permeable membrane.",
              tag: 'Biology',
            },
            {
              plain: 'Aesthetics may be defined as the branch of philosophy that deals with the principles of beauty and artistic taste.',
              html: '<span class="hl-blue">Aesthetics</span> <span class="hl-crimson">may be defined as</span> the branch of philosophy that deals with the principles of beauty and artistic taste.',
              tag: 'Arts',
            },
            {
              plain: 'Brand equity can be defined as the value premium that a company generates from a product with a recognizable name when compared to a generic equivalent.',
              html: '<span class="hl-blue">Brand equity</span> <span class="hl-crimson">can be defined as</span> the value premium that a company generates from a product with a recognizable name when compared to a generic equivalent.',
              tag: 'Economics',
            },
          ]
            .map(
              (item) => `
            <div class="pptx-sentence-row">
              ${speakBtnHtml(null, item.plain)}
              <div class="pptx-sentence-body"><p class="pptx-sentence-text">${item.html}</p></div>
              <span class="pptx-subject-chip">${item.tag}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `,
    },
    {
      num: 5,
      short: 'Pattern 3',
      title: 'Definition — Pattern 3',
      subtitle: 'Concise definitions using "refers to" — ideal for abstract concepts and qualities.',
      render: () => `
        <div class="pptx-formula-bar">
          <span class="pptx-formula-tag">Formula</span>
          <span class="pptx-formula-text">
            <span class="hl-blue">Term being defined</span> + <span class="hl-crimson">refers to</span> + <span class="hl-magenta">meaning / explanation</span>
          </span>
        </div>
        <div class="pptx-sentence-list">
          ${[
            {
              plain: 'A tariff refers to a tax imposed by one country on the goods and services imported from another country.',
              html: '<span class="hl-blue">A tariff</span> <span class="hl-crimson">refers to</span> a tax imposed by one country on the goods and services imported from another country.',
              tag: 'Economics',
            },
            {
              plain: 'Bandwidth refers to the maximum amount of data that can be transmitted over an internet connection in a given amount of time.',
              html: '<span class="hl-blue">Bandwidth</span> <span class="hl-crimson">refers to</span> the maximum amount of data that can be transmitted over an internet connection in a given amount of time.',
              tag: 'ICT',
            },
            {
              plain: 'Symmetry refers to a quality of an object in which it is unchanged in shape or size when it is reflected or rotated.',
              html: '<span class="hl-blue">Symmetry</span> <span class="hl-crimson">refers to</span> a quality of an object in which it is unchanged in shape or size when it is reflected or rotated.',
              tag: 'Math',
            },
          ]
            .map(
              (item) => `
            <div class="pptx-sentence-row">
              ${speakBtnHtml(null, item.plain)}
              <div class="pptx-sentence-body"><p class="pptx-sentence-text">${item.html}</p></div>
              <span class="pptx-subject-chip">${item.tag}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `,
    },
    {
      num: 6,
      short: 'Mixed Examples',
      title: 'Definition Patterns Across Subjects',
      subtitle: 'Spot how all three patterns work naturally across school subjects.',
      render: () => `
        <div class="pptx-sentence-list">
          ${[
            {
              plain: 'A mathematical equation can be defined as an expression that contains an equal symbol.',
              html: '<span class="hl-blue">A mathematical equation</span> <span class="hl-crimson">can be defined as</span> an expression that contains an equal symbol.',
              tag: 'Pattern 2',
            },
            {
              plain: 'Aerothermodynamics refers to the study of the exchange of heat between solids and gases.',
              html: '<span class="hl-blue">Aerothermodynamics</span> <span class="hl-crimson">refers to</span> the study of the exchange of heat between solids and gases.',
              tag: 'Pattern 3',
            },
            {
              plain: 'A sculpture is a three-dimensional work of art created by shaping or combining hard materials.',
              html: '<span class="hl-blue">A sculpture</span> <span class="hl-crimson">is</span> a three-dimensional work of art created by shaping or combining hard materials.',
              tag: 'Pattern 1',
            },
            {
              plain: 'An ecosystem is an environment where biotic and abiotic organisms live together to form a single habitat.',
              html: '<span class="hl-blue">An ecosystem</span> <span class="hl-crimson">is</span> an environment where biotic and abiotic organisms live together to form a single habitat.',
              tag: 'Pattern 1',
            },
            {
              plain: 'Inflation is the rate of increase in prices over a given period.',
              html: '<span class="hl-blue">Inflation</span> <span class="hl-crimson">is</span> the rate of increase in prices over a given period.',
              tag: 'Pattern 1',
            },
          ]
            .map(
              (item) => `
            <div class="pptx-sentence-row">
              ${speakBtnHtml(null, item.plain)}
              <div class="pptx-sentence-body"><p class="pptx-sentence-text">${item.html}</p></div>
              <span class="pptx-subject-chip">${item.tag}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `,
    },
  ];

  /* =========================================================
     MODULE 2: THE LANGUAGE OF DESCRIPTION (10 Slides)
     ========================================================= */
  const ADJECTIVE_PRACTICE = [
    { orig: 'The chemical reaction was <u>fast</u>.', upgrades: 'rapid, instantaneous, immediate, explosive, swift' },
    { orig: "The company's profits were <u>good</u> this year.", upgrades: 'strong, substantial, significant, robust, impressive' },
    { orig: 'The colors in the painting were <u>nice</u>.', upgrades: 'vibrant, vivid, harmonious, contrasting, pastel' },
    { orig: 'The shape was <u>big</u>.', upgrades: 'enormous, massive, large-scale, substantial' },
    { orig: "The athlete's movement was <u>quick</u>.", upgrades: 'agile, explosive, swift, nimble, rapid, brisk' },
    { orig: 'The king was a <u>bad</u> ruler.', upgrades: 'tyrannical, cruel, ineffective, corrupt, unjust, oppressive' },
  ];

  const DESCRIPTION_SLIDES = [
    {
      num: 1,
      short: 'Title',
      isCover: true,
      title: 'The Language of Description',
      subtitle: 'Making abstract ideas concrete through vivid, structured academic English.',
      render: () => `
        <div class="slide-cover-wrap">
          <span class="slide-cover-kicker">Academic English &bull; CALP</span>
          <h1 class="slide-cover-title">The Language of Description</h1>
          <p class="slide-cover-sub">Providing detailed, structured information about characteristics, shapes, diagrams, and processes across every subject.</p>
        </div>
      `,
    },
    {
      num: 2,
      short: 'Overview',
      title: 'Definition vs. Description & Why It Matters',
      subtitle: 'Understanding the shift from "What is it?" to "What is it like?"',
      render: () => `
        <div class="pptx-two-col" style="margin-bottom: 16px;">
          <div class="pptx-compare-card">
            <span class="pptx-compare-label">Definition</span>
            <div class="pptx-compare-q">"What is it?"</div>
            <p class="pptx-body">Places a term into its general class and states its defining rule.</p>
          </div>
          <div class="pptx-compare-card pptx-compare-card--accent">
            <span class="pptx-compare-label">Description</span>
            <div class="pptx-compare-q">"What is it like?"</div>
            <p class="pptx-body">Paints a concrete picture of shape, size, position, texture, or parts.</p>
          </div>
        </div>
        <div class="pptx-pillars-3">
          <div class="pptx-pillar"><strong>1. Makes Abstract Concrete</strong><span>Helps students visualize unfamiliar concepts</span></div>
          <div class="pptx-pillar"><strong>2. Observational Skills</strong><span>Guides students on what details to notice</span></div>
          <div class="pptx-pillar"><strong>3. Rich Vocabulary</strong><span>Replaces vague words (big, nice) with precise terms</span></div>
        </div>
      `,
    },
    {
      num: 3,
      short: 'Ex 1: Shape',
      title: 'Definition vs. Description — Parallelogram',
      subtitle: 'Compare the concise rule (Definition) with the visual walkthrough (Description).',
      render: () => `
        <div class="pptx-visual-split">
          <div class="pptx-diagram-card">
            <svg viewBox="0 0 260 150" width="230" height="135" aria-label="Green parallelogram">
              <polygon points="58,24 236,24 198,126 20,126" fill="#248a62" fill-opacity="0.2" stroke="#248a62" stroke-width="3.5" />
            </svg>
            <span class="pptx-diagram-caption">Parallelogram</span>
          </div>
          <div class="pptx-def-desc-stack">
            <div class="pptx-box">
              <div class="pptx-box-label">Definition</div>
              <div class="pptx-inline-audio">
                ${speakBtnHtml(null, 'A parallelogram is a quadrilateral that has two pairs of parallel sides.')}
                <p class="pptx-body">A parallelogram <span class="hl-crimson">is</span> a quadrilateral that has two pairs of parallel sides.</p>
              </div>
            </div>
            <div class="pptx-box pptx-box--soft">
              <div class="pptx-box-label">Description</div>
              <div class="pptx-inline-audio">
                ${speakBtnHtml(null, 'This specific parallelogram is a large, green shape. The top and bottom sides are long and horizontal, while the left and right sides are shorter and slanted. There are four vertices, or corners. The two opposite angles on the left and right are obtuse. The other two opposite angles, at the top and bottom, are acute, so they appear sharp.')}
                <p class="pptx-body">This specific parallelogram is a <span class="hl-blue">large, green</span> shape. The top and bottom sides are <span class="hl-blue">long and horizontal</span>, while the left and right sides are <span class="hl-blue">shorter and slanted</span>. <span class="hl-crimson">There are</span> four vertices, or corners. The opposite angles on the left and right are obtuse; the top and bottom angles are acute, so they <span class="hl-crimson">appear</span> sharp.</p>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      num: 4,
      short: 'Ex 2: SWOT',
      title: 'Definition vs. Description — SWOT Analysis',
      subtitle: 'Describing a structured 4-quadrant diagram spatially from top-left to bottom-right.',
      render: () => `
        <div class="pptx-visual-split">
          <div class="pptx-diagram-card">
            <div class="swot-grid" aria-label="SWOT Analysis 4 quadrants">
              <div class="swot-cell swot-s"><strong>S</strong><span>Strengths</span></div>
              <div class="swot-cell swot-w"><strong>W</strong><span>Weaknesses</span></div>
              <div class="swot-cell swot-o"><strong>O</strong><span>Opportunities</span></div>
              <div class="swot-cell swot-t"><strong>T</strong><span>Threats</span></div>
            </div>
            <span class="pptx-diagram-caption">SWOT Analysis</span>
          </div>
          <div class="pptx-def-desc-stack">
            <div class="pptx-box">
              <div class="pptx-box-label">Definition</div>
              <p class="pptx-body">A SWOT analysis <span class="hl-crimson">is</span> a strategic planning technique that identifies the strengths, weaknesses, opportunities, and threats of an organization or project.</p>
            </div>
            <div class="pptx-box pptx-box--soft">
              <div class="pptx-box-label">Description (Spatial Order)</div>
              <p class="pptx-body">Presented as a square divided into four equal quadrants: the <span class="hl-blue">two upper quadrants</span> describe internal factors (<span class="hl-blue">top-left</span>: Strengths; <span class="hl-blue">top-right</span>: Weaknesses). The <span class="hl-blue">two lower quadrants</span> describe external factors (in the <span class="hl-blue">bottom-left</span>, <span class="hl-crimson">there are</span> Opportunities; the <span class="hl-blue">bottom-right</span> describes Threats).</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      num: 5,
      short: 'Key Vocabulary',
      title: 'Description — Key Vocabulary (Lexis)',
      subtitle: 'Three lexical toolkits for vivid, accurate academic description.',
      render: () => `
        <div class="pptx-pillars-3" style="margin-bottom: 16px;">
          <div class="pptx-pillar"><strong>1. Lexis</strong><span>Precise adjectives, adverbs, and location phrases</span></div>
          <div class="pptx-pillar"><strong>2. Sentence Patterns</strong><span>There is/are, sensory verbs, participles</span></div>
          <div class="pptx-pillar"><strong>3. Organization</strong><span>Spatial, feature-based, or chronological flow</span></div>
        </div>
        <div class="pptx-vocab-grid">
          <div class="pptx-box">
            <div class="pptx-box-label">Precise Adjectives</div>
            <div class="pptx-chip-wrap">
              ${['large', 'tall', 'opaque', 'coarse', 'malleable', 'protruding', 'polished'].map((w) => `<span class="pptx-word-chip">${w}</span>`).join('')}
            </div>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">Adverbs of Manner</div>
            <div class="pptx-chip-wrap">
              ${['gradually', 'precisely', 'horizontally'].map((w) => `<span class="pptx-word-chip">${w}</span>`).join('')}
            </div>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">Location Phrases</div>
            <div class="pptx-chip-wrap">
              ${['above', 'below', 'adjacent to', 'opposite to'].map((w) => `<span class="pptx-word-chip">${w}</span>`).join('')}
            </div>
          </div>
        </div>
      `,
    },
    {
      num: 6,
      short: 'Patterns',
      title: 'Description — 3 Core Sentence Patterns',
      subtitle: 'High-utility structures for describing objects, lab reactions, and artwork.',
      render: () => `
        <div class="pptx-patterns-stack">
          <div class="pptx-box">
            <div class="pptx-box-label">1. There is / There are</div>
            <div class="pptx-sentence-list">
              <div class="pptx-sentence-row">${speakBtnHtml(null, 'On the outside of the plant cell, there is a rigid cell wall.')}<p class="pptx-sentence-text">On the outside of the plant cell, <span class="hl-crimson">there is</span> a rigid cell wall.</p></div>
              <div class="pptx-sentence-row">${speakBtnHtml(null, 'In the foreground of the painting, there are two small figures.')}<p class="pptx-sentence-text">In the foreground of the painting, <span class="hl-crimson">there are</span> two small figures.</p></div>
            </div>
          </div>
          <div class="pptx-two-col">
            <div class="pptx-box">
              <div class="pptx-box-label">2. Sensory &amp; Linking Verbs</div>
              <div class="pptx-sentence-list">
                <div class="pptx-sentence-row">${speakBtnHtml(null, 'After adding the second chemical, the solution appears cloudy.')}<p class="pptx-sentence-text">The solution <span class="hl-crimson">appears</span> cloudy.</p></div>
                <div class="pptx-sentence-row">${speakBtnHtml(null, 'The melody sounds melancholic.')}<p class="pptx-sentence-text">The melody <span class="hl-crimson">sounds</span> melancholic.</p></div>
              </div>
            </div>
            <div class="pptx-box">
              <div class="pptx-box-label">3. Participles (-ing / -ed)</div>
              <div class="pptx-sentence-list">
                <div class="pptx-sentence-row">${speakBtnHtml(null, 'The rotating planet creates the effect of day and night.')}<p class="pptx-sentence-text">The <span class="hl-crimson">rotating</span> planet creates day and night.</p></div>
                <div class="pptx-sentence-row">${speakBtnHtml(null, 'The museum displayed several restored artifacts from the excavation.')}<p class="pptx-sentence-text">Several <span class="hl-crimson">restored</span> artifacts.</p></div>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      num: 7,
      short: 'Organization',
      title: 'Organizational Patterns & Curriculum Uses',
      subtitle: 'Choose a predictable order so students can follow your description effortlessly.',
      render: () => `
        <div class="pptx-pillars-3" style="margin-bottom: 16px;">
          <div class="pptx-box">
            <div class="pptx-box-label">Spatial Order</div>
            <p class="pptx-body">Top to bottom, left to right, or outside to inside. Ideal for Biology diagrams and Art.</p>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">Feature-based</div>
            <p class="pptx-body">Grouping details by category — e.g. geography, then climate, then population.</p>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">Chronological</div>
            <p class="pptx-body">Following a clear time sequence for a process, reaction, or event.</p>
          </div>
        </div>
        <div class="pptx-curr-grid">
          <div class="pptx-curr-item"><strong>Language Arts</strong><span>Describing a character from a novel</span></div>
          <div class="pptx-curr-item"><strong>Chemistry</strong><span>Describing a substance before a lab</span></div>
          <div class="pptx-curr-item"><strong>Physics</strong><span>Describing an experiment setup</span></div>
          <div class="pptx-curr-item"><strong>Civics</strong><span>Describing branches of government</span></div>
          <div class="pptx-curr-item"><strong>Arts</strong><span>Describing a famous painting</span></div>
        </div>
      `,
    },
    {
      num: 8,
      short: 'Ex 3: Flower',
      title: 'Example 3 — Spatial Description: Parts of a Flower',
      subtitle: 'Moving predictably from the bottom stalk inward to the center.',
      render: () => `
        <div class="pptx-visual-split">
          <div class="pptx-diagram-card">
            <img src="img/pptx_image2.png" alt="Parts of a flower diagram" class="pptx-diagram-img" />
            <span class="pptx-diagram-caption">Bottom &rarr; Center (Biology)</span>
          </div>
          <div class="pptx-box pptx-box--soft">
            <div class="pptx-box-label">Spatial Description</div>
            <p class="pptx-body"><span class="hl-blue">At the very bottom</span>, <span class="hl-crimson">there is</span> a green stalk called the pedicel, connecting to a swollen green base called the receptacle. <span class="hl-blue">Growing from the receptacle</span>, <span class="hl-crimson">there are</span> pointed, leaf-like sepals. <span class="hl-blue">Above the sepals</span>, <span class="hl-crimson">there are</span> large, purple petals. <span class="hl-blue">Inside the petals</span>, you can see the stamens (thin filament + orange-brown anther). <span class="hl-blue">In the absolute center</span>, <span class="hl-crimson">there is</span> the pistil: the textured yellow stigma at the top, a slender style, and the swollen green ovary at the base.</p>
          </div>
        </div>
      `,
    },
    {
      num: 9,
      short: 'Ex 4: Court',
      title: 'Example 4 — Spatial Description: Badminton Court',
      subtitle: 'Combining spatial signposts with precise measurements.',
      render: () => `
        <div class="pptx-visual-split">
          <div class="pptx-diagram-card">
            <img src="img/pptx_image3.png" alt="Badminton court dimensions diagram" class="pptx-diagram-img" />
            <span class="pptx-diagram-caption">Outside &rarr; Inside (PE)</span>
          </div>
          <div class="pptx-box pptx-box--soft">
            <div class="pptx-box-label">Spatial &amp; Quantitative Description</div>
            <p class="pptx-body">A standard badminton court is a perfectly rectangular area measuring <strong>13.4 meters long</strong> and <strong>6.1 meters wide</strong>. <span class="hl-blue">In the center</span>, <span class="hl-crimson">there is</span> a net 1.55 meters high dividing the court into two equal halves. The <span class="hl-blue">outermost lines</span> mark the full width for doubles; <span class="hl-blue">inside these</span>, two parallel lines create the narrower singles court (5.18 meters wide). <span class="hl-blue">On each half</span>, a short service line sits 1.98 meters from the net, while a straight center line divides the area into right and left service boxes.</p>
          </div>
        </div>
      `,
    },
    {
      num: 10,
      short: "Let's Practice",
      title: "Let's Practice: Upgrade Simple Adjectives",
      subtitle: 'Brainstorm stronger academic adjectives for each underlined word, then click Reveal.',
      render: (lessonState) => `
        <div class="pptx-adj-list">
          ${ADJECTIVE_PRACTICE.map((row, i) => {
            const revealed = Boolean(lessonState.revealedAdj && lessonState.revealedAdj[i]);
            return `
              <div class="pptx-adj-card${revealed ? ' is-revealed' : ''}">
                <div class="pptx-adj-top">
                  <span class="pptx-adj-num">${i + 1}</span>
                  <span class="pptx-adj-orig">${row.orig}</span>
                  <button type="button" class="practice-btn-ghost" data-lesson-reveal-adj="${i}">
                    ${revealed ? 'Hide' : 'Reveal Upgrades'}
                  </button>
                </div>
                ${revealed ? `<div class="pptx-adj-answer"><strong>Academic alternatives:</strong> ${esc(row.upgrades)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `,
    },
  ];

  /* =========================================================
     MODULE 3: THE LANGUAGE OF MATHEMATICAL OPERATIONS (13 Slides)
     ========================================================= */
  const WORKED_EXAMPLES = [
    {
      id: 'linear',
      label: 'Linear: 3x − 5 = 4',
      steps: [
        { tag: 'Start', eq: '3x − 5 = 4', sub: 'Goal: isolate x', phraseId: 'p-554' },
        { tag: 'Step 1', eq: '3x − 5 + 5 = 4 + 5', sub: '⇒ 3x = 9', phraseId: 'p-550' },
        { tag: 'Step 2', eq: '3x ÷ 3 = 9 ÷ 3', sub: '⇒ x = 3', phraseId: 'p-548' },
        { tag: 'Check', eq: '3(3) − 5 = 4', sub: '9 − 5 = 4 ✓', phraseId: 'p-555' },
      ],
    },
    {
      id: 'exponential',
      label: 'Exponential: 3 · 10ˣ = 300',
      steps: [
        { tag: 'Start', eq: '3 · 10ˣ = 300', sub: 'Goal: isolate x', phraseId: 'p-554' },
        { tag: 'Step 1', eq: '10ˣ = 100', sub: 'Divide 300 by 3', phraseId: 'p-548' },
        { tag: 'Step 2', eq: 'log(10ˣ) = log(100)', sub: '⇒ x = 2', phraseId: 'p-552' },
      ],
    },
    {
      id: 'quadratic',
      label: 'Square Root: x² / 2 = 8',
      steps: [
        { tag: 'Start', eq: 'x² / 2 = 8', sub: 'Goal: isolate x²', phraseId: 'p-554' },
        { tag: 'Step 1', eq: 'x² = 16', sub: 'Clear the fraction', phraseId: 'p-549' },
        { tag: 'Step 2', eq: 'x = ±√16', sub: '⇒ x = ±4', phraseId: 'p-553' },
        { tag: 'Recall', eq: '√16 = 4', sub: 'Principal root', phraseId: 'p-547' },
      ],
    },
  ];

  const MATH_PRACTICE_ITEMS = [
    { prompt: 'Read this decimal aloud: <strong>3.14</strong>', hint: 'point (not comma) + digit by digit', answers: [{ pid: 'p-513', text: 'Three point one four.' }] },
    { prompt: 'Give 2 ways to pronounce: <strong>3/4</strong>', hint: 'UK/US common vs US ordinal', answers: [{ pid: 'p-519', text: 'Three quarters — or: three-fourths.' }] },
    { prompt: 'Read this power & root: <strong>2⁵</strong> and <strong>∛27 = 3</strong>', hint: 'to the power of... / cube root of...', answers: [{ pid: 'p-544', text: 'Two to the power of five.' }, { pid: 'p-556', text: 'The cube root of twenty-seven is three.' }] },
    { prompt: 'Express <strong>2 + 3 = 5</strong> in 3 different ways', hint: 'plus / the sum of / if you add...', answers: [{ pid: 'p-524', text: 'Two plus three is five.' }, { pid: 'p-526', text: 'The sum of two and three is five.' }, { pid: 'p-527', text: 'If you add two and three, you will get five.' }] },
    { prompt: 'Express <strong>2 × 3 = 6</strong> in 3 different ways', hint: 'times / the product of / if you multiply...', answers: [{ pid: 'p-533', text: 'Two times three equals six.' }, { pid: 'p-535', text: 'The product of two and three is six.' }, { pid: 'p-536', text: 'If you multiply two by three, you will get six.' }] },
    { prompt: 'Narrate: <strong>3x = 9 &rarr; x = 3</strong> and <strong>10ˣ = 100 &rarr; log</strong>', hint: 'Divide both sides... / Take the logarithm...', answers: [{ pid: 'p-548', text: 'Divide both sides by three.' }, { pid: 'p-552', text: 'Take the logarithm of both sides.' }] },
  ];

  function spokenMath(text) {
    return `<div class="pptx-sentence-row">
      ${speakBtnHtml(null, text)}
      <p class="pptx-sentence-text">${esc(text)}</p>
    </div>`;
  }

  const EQUATION_PROMPTS = [
    [
      '2x + 6 = 16',
      ['2x = 10', 'Subtract six from both sides to leave two x on the left.'],
      ['x = 5', 'Divide both sides by two to get x equals five.'],
      ['2(5) + 6 = 16', 'Substitute five for x. Ten plus six equals sixteen, so the solution checks out.'],
    ],
    [
      '5x − 4 = 2x + 8',
      ['3x − 4 = 8', 'Subtract two x from both sides to collect the variable terms on the left.'],
      ['3x = 12', 'Add four to both sides to isolate three x.'],
      ['x = 4', 'Divide both sides by three. This gives us x equals four.'],
      ['5(4) − 4 = 2(4) + 8', 'Substitute four for x. Both sides equal sixteen.'],
    ],
    [
      'x² + 5 = 30',
      ['x² = 25', 'Subtract five from both sides. That leaves x squared equals twenty-five.'],
      ['x = ±5', 'Both five and negative five square to twenty-five, so there are two solutions.'],
      ['5² + 5 = 30  and  (−5)² + 5 = 30', 'Check each solution in the original equation. In both cases, twenty-five plus five equals thirty.'],
    ],
  ];

  function renderEquationPractice({ equationIndex, equationStep }) {
    const [start, ...steps] = EQUATION_PROMPTS[equationIndex];
    const [result, sample] = steps[equationStep];
    const before = equationStep === 0 ? start : steps[equationStep - 1][0];
    return `
      <div class="example-switcher">
        ${EQUATION_PROMPTS.map(([equation], index) => `
          <button type="button" class="example-pill${index === equationIndex ? ' is-active' : ''}"
            aria-pressed="${index === equationIndex}" data-equation-index="${index}">${esc(equation)}</button>
        `).join('')}
      </div>
      <div class="pptx-mini-stack">
        <div class="math-hero-banner" style="margin-bottom:0">
          <span class="math-hero-eq" style="font-size:clamp(1.25rem,2.3vw,2rem)">${esc(before)} &rarr; <span class="math-hero-eq--accent">${esc(result)}</span></span>
        </div>
        <div class="example-switcher">
          <button type="button" class="practice-btn-ghost" data-equation-step="0">Restart</button>
          <button type="button" class="practice-btn-ghost" data-equation-step="${equationStep - 1}" ${equationStep === 0 ? 'disabled' : ''}>Previous step</button>
          <strong class="pptx-body">Step ${equationStep + 1} of ${steps.length}</strong>
          <button type="button" class="practice-btn-ghost" data-equation-step="${equationStep + 1}" ${equationStep === steps.length - 1 ? 'disabled' : ''}>Next step</button>
        </div>
        <p class="pptx-lead">${equationStep === steps.length - 1 ? 'How would you explain this check to your students?' : 'What changed? Explain the operation and why it works.'}</p>
        <details>
          <summary class="practice-btn-ghost" style="display:list-item;width:fit-content">Sample explanation</summary>
          ${spokenMath(sample)}
        </details>
      </div>`;
  }

  const MATH_SLIDES = [
    {
      num: 1,
      short: 'Title',
      isCover: true,
      title: 'The Language of Mathematical Operations',
      subtitle: 'Verbalizing decimals, fractions, powers, roots, operations, and equations clearly in English.',
      render: () => `
        <div class="slide-cover-wrap">
          <span class="slide-cover-kicker">Academic English &bull; CALP</span>
          <h1 class="slide-cover-title">The Language of Mathematical Operations</h1>
          <p class="slide-cover-sub">Turn silent symbols (+, −, ×, ÷, %, ², ∛, log) into clear, natural spoken English for bilingual classrooms.</p>
        </div>
      `,
    },
    {
      num: 2,
      short: 'Overview',
      title: 'Everyday vs. Academic Math Language',
      subtitle: 'Why verbalizing mathematical steps builds deeper student understanding.',
      render: () => `
        <div class="pptx-two-col" style="margin-bottom: 18px;">
          <div class="pptx-compare-card">
            <span class="pptx-compare-label">Everyday Classroom Talk</span>
            <div class="pptx-compare-q">"2 times 3 is 6."</div>
            <p class="pptx-body">Quick, friendly phrasing for mental math and rapid drills.</p>
          </div>
          <div class="pptx-compare-card pptx-compare-card--accent">
            <span class="pptx-compare-label">Academic English (CALP)</span>
            <div class="pptx-compare-q">"The product of 2 and 3 equals 6."</div>
            <p class="pptx-body">Formal terminology used in international textbooks and exams.</p>
          </div>
        </div>
        <div class="pptx-pillars-3">
          <div class="pptx-pillar"><strong>1. Symbols to Meaning</strong><span>Connects visual notation to spoken reasoning</span></div>
          <div class="pptx-pillar"><strong>2. Exam Readiness</strong><span>Builds fluency with sum, product, quotient, root</span></div>
          <div class="pptx-pillar"><strong>3. Step-by-Step Logic</strong><span>Models how to narrate solving equations aloud</span></div>
        </div>
      `,
    },
    {
      num: 3,
      short: 'Decimals',
      title: 'How to Say Decimals',
      subtitle: 'Use a decimal point (never a comma) and pronounce digits after the point one by one.',
      render: (_, ctx) => `
        <div class="math-hero-banner">
          <span class="math-hero-eq">3.14 &rarr; <span class="math-hero-eq--accent">three point one four</span></span>
          <span class="pptx-subject-chip">Not "fourteen"!</span>
        </div>
        <div class="math-big-card-grid">
          ${renderBigMathCard('p-510', ctx)}
          ${renderBigMathCard('p-511', ctx)}
          ${renderBigMathCard('p-512', ctx)}
          ${renderBigMathCard('p-513', ctx)}
          ${renderBigMathCard('p-514', ctx)}
        </div>
      `,
    },
    {
      num: 4,
      short: 'Fractions',
      title: 'Pronouncing Fractions in Different Ways',
      subtitle: 'Cardinal numerator + ordinal denominator — or use "over" for larger fractions and algebra.',
      render: (_, ctx) => `
        <div class="math-big-card-grid">
          ${renderBigMathCard('p-516', ctx)}
          ${renderBigMathCard('p-518', ctx)}
          ${renderBigMathCard('p-519', ctx)}
          ${renderBigMathCard('p-520', ctx)}
          ${renderBigMathCard('p-521', ctx)}
          ${renderBigMathCard('p-523', ctx)}
        </div>
      `,
    },
    {
      num: 5,
      short: 'Percent',
      title: 'When Do We Say Percent or Percentage?',
      subtitle: 'Percent means “out of a hundred”. A percentage is a proportion expressed in hundredths.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-two-col">
            <div class="pptx-box">
              <div class="pptx-box-label">Number + percent</div>
              <p class="pptx-body">Read % as <strong>percent</strong> after a number.</p>
              <p class="pptx-lead">12.5% → twelve point five percent</p>
              ${spokenMath('Twelve point five percent of eighty is ten.')}
            </div>
            <div class="pptx-box">
              <div class="pptx-box-label">Percentage as a noun</div>
              <p class="pptx-body">Use <strong>percentage</strong> to ask about a share or describe its size.</p>
              <p class="pptx-lead">a small percentage of the class</p>
              ${spokenMath('What percentage of the class walked to school?')}
            </div>
          </div>
          <div class="pptx-box pptx-box--soft">
            <div class="pptx-box-label">10 out of 40 students walked to school</div>
            <div style="background:var(--brand-mid);border-radius:var(--radius-sm);overflow:hidden;margin-bottom:8px">
              <div style="width:25%;background:var(--brand-primary);color:var(--bg-main);text-align:center">25%</div>
            </div>
            <p class="pptx-body"><strong>10 ÷ 40 × 100 = 25</strong> &nbsp; “Twenty-five percent of the class walked to school.”</p>
          </div>
        </div>`,
    },
    {
      num: 6,
      short: 'Powers',
      title: 'How to Say Powers & Exponents',
      subtitle: 'Special names for ² (squared) and ³ (cubed); use "to the power of" for everything else.',
      render: (_, ctx) => `
        <div class="math-hero-banner">
          <span class="math-hero-eq">2⁵ &rarr; <span class="math-hero-eq--accent">two to the power of five</span></span>
          <span class="pptx-subject-chip">Base + Exponent</span>
        </div>
        <div class="math-big-card-grid">
          ${renderBigMathCard('p-542', ctx)}
          ${renderBigMathCard('p-543', ctx)}
          ${renderBigMathCard('p-544', ctx)}
          ${renderBigMathCard('p-545', ctx)}
          ${renderBigMathCard('p-546', ctx)}
        </div>
      `,
    },
    {
      num: 7,
      short: 'Roots',
      title: 'Square Root, Cube Root, Fourth Root & nth Root',
      subtitle: 'Pronouncing radical expressions clearly from square roots up to general nth roots.',
      render: (_, ctx) => `
        <div class="pptx-formula-bar">
          <span class="pptx-formula-tag">Pattern</span>
          <span class="pptx-formula-text">The <span class="hl-crimson">square / cube / fourth / nth root of</span> <span class="hl-blue">[number]</span> is <span class="hl-magenta">[result]</span>.</span>
        </div>
        <div class="math-big-card-grid math-big-card-grid--2">
          ${renderBigMathCard('p-547', ctx)}
          ${renderBigMathCard('p-556', ctx)}
          ${renderBigMathCard('p-557', ctx)}
          ${renderBigMathCard('p-558', ctx)}
        </div>
      `,
    },
    {
      num: 8,
      short: '+ & −',
      title: 'Expressing Addition & Subtraction',
      subtitle: 'Three natural ways to say every equation: direct verb, formal noun, and conditional.',
      render: (_, ctx) => `
        <div class="math-big-ops-grid">
          <div class="math-big-ops-panel">
            <div class="math-big-ops-hero">
              <span class="math-hero-eq">2 + 3 = 5</span>
              <span class="math-big-ops-label">Addition</span>
            </div>
            ${renderMathSentenceRow('p-524', 'Two <span class="hl-crimson">plus</span> three is five.', null, ctx)}
            ${renderMathSentenceRow('p-526', 'The <span class="hl-crimson">sum</span> of two and three is five.', null, ctx)}
            ${renderMathSentenceRow('p-527', '<span class="hl-blue">If you add</span> two and three, you will get five.', null, ctx)}
          </div>
          <div class="math-big-ops-panel">
            <div class="math-big-ops-hero">
              <span class="math-hero-eq">8 − 3 = 5</span>
              <span class="math-big-ops-label">Subtraction</span>
            </div>
            ${renderMathSentenceRow('p-529', 'Eight <span class="hl-crimson">minus</span> three equals five.', null, ctx)}
            ${renderMathSentenceRow('p-531', 'The <span class="hl-crimson">difference</span> between eight and three is five.', null, ctx)}
            ${renderMathSentenceRow('p-532', '<span class="hl-blue">If you subtract</span> three from eight, you will get five.', null, ctx)}
          </div>
        </div>
      `,
    },
    {
      num: 9,
      short: '× & ÷',
      title: 'Expressing Multiplication & Division',
      subtitle: 'Pair everyday verbs (times, divided by) with academic nouns (product, quotient).',
      render: (_, ctx) => `
        <div class="math-big-ops-grid">
          <div class="math-big-ops-panel">
            <div class="math-big-ops-hero">
              <span class="math-hero-eq">2 × 3 = 6</span>
              <span class="math-big-ops-label">Multiplication</span>
            </div>
            ${renderMathSentenceRow('p-533', 'Two <span class="hl-crimson">times</span> three equals six.', null, ctx)}
            ${renderMathSentenceRow('p-535', 'The <span class="hl-crimson">product</span> of two and three is six.', null, ctx)}
            ${renderMathSentenceRow('p-536', '<span class="hl-blue">If you multiply</span> two by three, you will get six.', null, ctx)}
          </div>
          <div class="math-big-ops-panel">
            <div class="math-big-ops-hero">
              <span class="math-hero-eq">12 ÷ 3 = 4</span>
              <span class="math-big-ops-label">Division</span>
            </div>
            ${renderMathSentenceRow('p-538', 'Twelve <span class="hl-crimson">divided by</span> three equals four.', null, ctx)}
            ${renderMathSentenceRow('p-539', 'The <span class="hl-crimson">quotient</span> of twelve and three is four.', null, ctx)}
            ${renderMathSentenceRow('p-540', '<span class="hl-blue">If you divide</span> twelve by three, you will get four.', null, ctx)}
          </div>
        </div>
      `,
    },
    {
      num: 10,
      short: 'Equations',
      title: 'In Action: Solving Equations Step by Step',
      subtitle: 'Annotated whiteboard examples — click any step to hear the teacher narration.',
      render: (lessonState, ctx) => {
        const exIdx = lessonState.exampleIndex || 0;
        const ex = WORKED_EXAMPLES[exIdx] || WORKED_EXAMPLES[0];
        return `
          <div class="example-switcher">
            ${WORKED_EXAMPLES.map(
              (item, i) => `
              <button type="button" class="example-pill${i === exIdx ? ' is-active' : ''}" data-lesson-example="${i}">${esc(item.label)}</button>
            `
            ).join('')}
          </div>
          <div class="whiteboard">
            ${ex.steps
              .map((st) => {
                const ph = ctx.phraseMap.get(st.phraseId);
                if (!ph) return '';
                const { spoken } = splitMathDisplay(ph.en);
                const isSpeaking = ctx.speakingPhraseId === ph.id;
                return `
                  <div class="wb-step${isSpeaking ? ' is-speaking' : ''}" data-phrase-id="${esc(ph.id)}">
                    <div class="wb-math-col">
                      <span class="wb-step-tag">${esc(st.tag)}</span>
                      <span class="wb-equation">${esc(st.eq)}</span>
                      <span class="wb-equation-sub">${esc(st.sub)}</span>
                    </div>
                    <div class="wb-arrow" aria-hidden="true">&rarr;</div>
                    <div class="wb-say-col">
                      ${speakBtnHtml(ph.id, null)}
                      <div>
                        <button type="button" class="wb-say-en" data-lesson-speak="${esc(ph.id)}">"${esc(spoken)}"</button>
                        <p class="wb-say-id">${esc(ph.idText)}</p>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      },
    },
    {
      num: 11,
      short: 'Explain Each Step',
      title: 'Practice • Explain Each Step Aloud',
      subtitle: 'Choose an equation. Ask a teacher to explain the change before revealing the sample explanation.',
      render: renderEquationPractice,
    },
    {
      num: 12,
      short: 'Across Subjects',
      title: 'Mathematical Language Across the Curriculum',
      subtitle: 'Clear math English supports STEM, social sciences, and sports lessons alike.',
      render: () => `
        <div class="pptx-curr-grid" style="margin-bottom: 18px;">
          <div class="pptx-curr-item"><strong>Physics</strong><span>Formulas, negative powers (10⁻³), isolating variables</span></div>
          <div class="pptx-curr-item"><strong>Chemistry</strong><span>Molar ratios, decimals, and pH logarithms</span></div>
          <div class="pptx-curr-item"><strong>Economics</strong><span>Percentages, differences, and growth rates</span></div>
          <div class="pptx-curr-item"><strong>Geography</strong><span>Map scales, fractions, and population ratios</span></div>
          <div class="pptx-curr-item"><strong>PE &amp; Sports</strong><span>Court dimensions (13.4 m × 6.1 m) and averages</span></div>
        </div>
        <div class="pptx-box pptx-box--soft">
          <div class="pptx-box-label">Classroom Habit</div>
          <p class="pptx-body">Always <strong>narrate each step aloud in full English</strong> while writing on the board (e.g. <em>"Divide both sides by three"</em>). Hearing the pattern repeatedly builds students' academic fluency naturally.</p>
        </div>
      `,
    },
    {
      num: 13,
      short: "Let's Practice",
      title: "Let's Practice: Say It Like a Math Teacher",
      subtitle: 'Speak each answer aloud first, then click Reveal to check and listen.',
      render: (lessonState, ctx) => `
        <div class="pptx-adj-list">
          ${MATH_PRACTICE_ITEMS.map((item, i) => {
            const revealed = Boolean(lessonState.revealedMath && lessonState.revealedMath[i]);
            return `
              <div class="pptx-adj-card${revealed ? ' is-revealed' : ''}">
                <div class="pptx-adj-top">
                  <span class="pptx-adj-num">${i + 1}</span>
                  <div style="flex:1;">
                    <div class="pptx-adj-orig">${item.prompt}</div>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Hint: ${esc(item.hint)}</div>
                  </div>
                  <button type="button" class="practice-btn-ghost" data-lesson-reveal-math="${i}">
                    ${revealed ? 'Hide' : 'Reveal'}
                  </button>
                </div>
                ${
                  revealed
                    ? `
                      <div class="pptx-adj-answer">
                        <div class="pptx-sentence-list" style="margin-top:6px;">
                          ${item.answers
                            .map((a) => {
                              const isSpeaking = ctx.speakingPhraseId === a.pid;
                              return `
                                <div class="pptx-sentence-row${isSpeaking ? ' is-speaking' : ''}" data-phrase-id="${esc(a.pid)}" style="background:#ffffff;">
                                  ${speakBtnHtml(a.pid, null)}
                                  <p class="pptx-sentence-text"><strong>${esc(a.text)}</strong></p>
                                </div>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>
                    `
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>
      `,
    },
  ];

  /* =========================================================
     MODULE 4: THE LANGUAGE OF INSTRUCTION
     ========================================================= */
  function instructionRows(lines) {
    return `<div class="pptx-sentence-list">${lines.map(([start, verb, object, place]) => {
      const spoken = [start, verb, object, place].filter(Boolean).join(' ') + '.';
      return `
        <div class="pptx-sentence-row">
          ${speakBtnHtml(null, spoken)}
          <p class="pptx-sentence-text"><span class="hl-blue">${esc(start)}</span>
            <strong class="hl-magenta">${esc(verb)}</strong>${object ? ' ' + esc(object) : ''}${place ? ' <u>' + esc(place) + '</u>' : ''}.</p>
        </div>`;
    }).join('')}</div>`;
  }

  function subjectSlide(num, short, title, subtitle, steps, caption, diagram) {
    return {
      num, short, title, subtitle,
      render: () => `
        <div class="pptx-two-col">
          ${instructionRows(steps)}
          <div class="pptx-box">
            <div class="pptx-box-label">${esc(caption)}</div>
            ${diagram}
          </div>
        </div>
        <p class="pptx-body" style="margin-top:12px"><span class="hl-blue">Transition</span> &nbsp; + &nbsp;
          <span class="hl-magenta">base verb</span> &nbsp; + &nbsp; object &nbsp; + &nbsp; <u>place or direction</u></p>
      `,
    };
  }

  function diagramPanel(label, description, shapes) {
    return `
      <div class="pptx-pillar" style="text-align:center">
        <svg viewBox="0 0 180 104" width="100%" height="104" role="img" aria-label="${esc(description)}"
          fill="none" stroke="var(--dark-blue)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
          ${shapes}
        </svg>
        ${label}
      </div>`;
  }

  function writingSlide(num, short, title, task, panels, answers) {
    return {
      num, short, title, subtitle: task,
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-pillars-3">
            ${panels.map(([description, shapes], i) =>
              diagramPanel(`<strong>Step ${i + 1}</strong>`, description, shapes)
            ).join('')}
          </div>
          <p class="pptx-body">Write one command per picture. Use transitions and specify how or where to act.</p>
          <button type="button" class="practice-btn-ghost" style="align-self:flex-start"
            aria-expanded="false" aria-controls="instructionAnswers">Show sample answers</button>
          <div id="instructionAnswers" class="pptx-box pptx-box--soft" hidden>
            ${answers.map(([transition, command]) => `
              <p class="pptx-body"><span class="hl-blue">${esc(transition)}</span> ${esc(command)}</p>
            `).join('')}
          </div>
        </div>`,
    };
  }

  const square = '<rect x="50" y="12" width="80" height="80" fill="var(--brand-light)"/>';
  const diagonal = '<path d="M50 92L130 12" stroke="var(--accent-magenta)" stroke-width="3"/>';
  const pot = `
    <path d="M50 44H130L120 97H60Z" fill="var(--accent-coral-soft)"/>
    <path d="M54 56H126L119 94H61Z" fill="var(--accent-yellow-border)" stroke="none"/>`;
  const seed = '<ellipse cx="90" cy="65" rx="6" ry="4" fill="var(--accent-green)" transform="rotate(-30 90 65)"/>';
  const axes = `
    <path d="M32 8V84H162"/>
    <path d="M28 24H160M28 54H160" stroke="var(--brand-mid)" stroke-dasharray="4 4"/>
    <g fill="var(--dark-blue)" stroke="none" font-size="13" text-anchor="middle">
      <text x="19" y="89">0</text><text x="19" y="59">2</text><text x="19" y="29">4</text>
      <text x="67" y="100">A</text><text x="125" y="100">B</text>
    </g>`;
  const barA = '<rect x="52" y="54" width="30" height="29" fill="var(--brand-primary)" stroke="none"/>';

  const INSTRUCTION_SLIDES = [
    {
      num: 1,
      short: 'Title',
      isCover: true,
      title: 'The Language of Instruction',
      render: () => `
        <div class="slide-cover-wrap">
          <span class="slide-cover-kicker">Academic English &bull; CALP</span>
          <h1 class="slide-cover-title">The Language of Instruction</h1>
          <p class="slide-cover-sub">Give step-by-step instructions in English. Help students use the same patterns to guide a classmate through a task in your subject.</p>
        </div>
      `,
    },
    {
      num: 2,
      short: 'Imperatives',
      title: 'Start With the Base Verb',
      subtitle: 'In an imperative, the listener is the understood subject. Usually, leave out “you”.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-two-col">
            <div class="pptx-box">
              <div class="pptx-box-label">Statement &bull; Subject + verb + object</div>
              <p class="pptx-lead"><strong>You</strong> draw a circle.</p>
              <p class="pptx-body">This describes what someone does.</p>
            </div>
            <div class="pptx-box pptx-box--soft">
              <div class="pptx-box-label">Instruction &bull; Base verb + object</div>
              <p class="pptx-lead"><span class="hl-magenta">Draw</span> a circle.</p>
              <p class="pptx-body">The verb tells the listener what to do.</p>
            </div>
          </div>
          <p class="pptx-body">Some verbs stand alone. To tell students what to avoid, use <strong>do not + base verb</strong>.</p>
          ${instructionRows([['', 'Listen'], ['', 'Do not erase', 'the circle']])}
        </div>`,
    },
    {
      num: 3,
      short: 'Sentence Pattern',
      title: 'Build an Instruction One Phrase at a Time',
      subtitle: 'Start with the action. Add what to act on, where to do it, and when it comes in the sequence.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-pillars-4">
            <div class="pptx-pillar"><strong>When?</strong><span>Transition</span></div>
            <div class="pptx-pillar"><strong>Do what?</strong><span>Base verb</span></div>
            <div class="pptx-pillar"><strong>What?</strong><span>Object</span></div>
            <div class="pptx-pillar"><strong>Where?</strong><span>Place phrase</span></div>
          </div>
          ${instructionRows([
            ['', 'Write', 'the date'],
            ['', 'Write', 'the date', 'at the top of the page'],
            ['First,', 'write', 'the date', 'at the top of the page'],
          ])}
          <p class="pptx-body">Say the last instruction again. Replace <strong>the date</strong> with your topic and choose a new location.</p>
        </div>`,
    },
    {
      num: 4,
      short: 'Transitions',
      title: 'Guide Students From One Step to the Next',
      subtitle: 'Put a transition before the command. Pause briefly after it when you speak.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-two-col">
            <div class="pptx-box">
              <div class="pptx-box-label">First or firstly</div>
              <p class="pptx-body"><strong>First</strong> is common in spoken instructions. <strong>Firstly</strong> introduces a more formal list, often followed by <strong>secondly</strong>.</p>
              <p class="pptx-lead">Firstly, identify the two variables.</p>
            </div>
            <div class="pptx-box pptx-box--soft">
              <div class="pptx-box-label">Initially &bull; At the beginning</div>
              <p class="pptx-body">Use <strong>initially</strong> for a starting condition that will change later.</p>
              <p class="pptx-lead">Initially, keep the lid on. After a minute, remove it.</p>
            </div>
          </div>
          ${instructionRows([['First,', 'read', 'the question'], ['Next,', 'underline', 'the variables'], ['Finally,', 'compare', 'your answers']])}
        </div>`,
    },
    {
      num: 5,
      short: 'Place & Direction',
      title: 'Tell Students Where to Act',
      subtitle: 'A place adverb can stand alone. A preposition introduces a reference point, such as a line or a box.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-two-col">
            <div class="pptx-box">
              <div class="pptx-box-label">Verb + object + adverb</div>
              <p class="pptx-body">Point to the location as you speak.</p>
              ${instructionRows([['', 'Write', 'your name', 'here'], ['', 'Draw', 'a line', 'below']])}
            </div>
            <div class="pptx-box">
              <div class="pptx-box-label">Verb + object + preposition + noun phrase</div>
              <p class="pptx-body">Name the reference point so students can find it.</p>
              ${instructionRows([['', 'Write', 'your name', 'in the box'], ['', 'Draw', 'a line', 'below the title']])}
            </div>
          </div>
          <p class="pptx-body"><strong>Direction</strong> &bull; Move the marker <u>upwards</u>. Move the marker <u>towards the top of the chart</u>.</p>
        </div>`,
    },
    {
      num: 6,
      short: 'Adverbs of Manner',
      title: 'How Should Students Perform the Action?',
      subtitle: 'An adverb of manner tells us how to do something. Many end in –ly, but some, such as fast, do not.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-pillars-3">
            ${diagramPanel('<strong>Science • Speed</strong>', 'A spoon moving slowly around a bowl', `
              <path d="M31 50Q41 94 90 94T149 50Z" fill="var(--brand-mid)"/>
              <ellipse cx="90" cy="50" rx="59" ry="13" fill="var(--brand-light)"/>
              <path d="M90 53L117 10" stroke-width="7"/>
              <path d="M48 33C33 10 95 9 97 24L91 18M97 24L101 16" stroke="var(--accent-magenta)"/>`)}
            ${diagramPanel('<strong>Art • Pressure</strong>', 'A pencil leaving a faint line', `
              <path d="M20 82H158" stroke="var(--brand-mid)"/>
              <path d="M94 82L99 63L146 16L160 30L113 77Z" fill="var(--accent-yellow)"/>
              <path d="M99 63L113 77M136 26L150 40M94 82L100 76"/>`)}
            ${diagramPanel('<strong>PE • Position</strong>', 'A person standing with head, shoulders and feet aligned', `
              <path d="M63 8V94" stroke="var(--accent-magenta)" stroke-dasharray="4 4"/>
              <circle cx="90" cy="17" r="10" fill="var(--accent-yellow)"/>
              <path d="M90 28V60M74 57V35H106V57M82 93L90 60L98 93" stroke-width="5"/>
              <path d="M50 96H130"/>`)}
          </div>
          <div class="pptx-pillars-3">
            ${[['Mix', 'slowly'], ['Sketch the line', 'lightly'], ['Stand', 'straight']].map(([action, manner]) => `
              <div class="pptx-sentence-row">
                ${speakBtnHtml(null, action + ' ' + manner + '.')}
                <p class="pptx-sentence-text">${action} <span class="hl-magenta">${manner}</span>.</p>
              </div>`).join('')}
          </div>
          <p class="pptx-body"><strong>Verb + adverb</strong> &nbsp; Mix <span class="hl-magenta">slowly</span>.</p>
          <p class="pptx-body"><strong>Verb + object + adverb</strong> &nbsp; Mix the ingredients <span class="hl-magenta">slowly</span>. Put the adverb after the object.</p>
        </div>`,
    },
    subjectSlide(7, 'Mathematics', 'Mathematics • Mark a Number Line',
      'Ask students to use the distance between ticks to check the position of each number.',
      [
        ['First,', 'write', 'zero', 'under the middle tick'],
        ['Then,', 'write', 'one', 'under the next tick to the right'],
        ['Finally,', 'write', 'minus one', 'under the next tick to the left of zero'],
      ], 'One unit between ticks', `
        <div style="display:grid;grid-template-columns:repeat(5,1fr);text-align:center;margin:56px 0 24px;font-size:1.3rem;color:var(--dark-blue)">
          ${['', '−1', '0', '1', ''].map(value => `
            <div style="border-top:2px solid var(--brand-primary)">
              <div style="margin:-12px auto 6px;width:2px;height:22px;background:var(--brand-primary)"></div>
              <strong>${value}</strong>
            </div>`).join('')}
        </div>
        <p class="pptx-body" style="text-align:center">← smaller &nbsp; &nbsp; larger →</p>`),
    subjectSlide(8, 'Geography', 'Geography • Draw a Sketch Map',
      'Give students a blank square map. Use compass directions to describe the position of each landmark.',
      [
        ['First,', 'mark', 'the school', 'in the centre of the map'],
        ['Next,', 'draw', 'a park', 'north of the school'],
        ['Finally,', 'add', 'a river', 'east of the school'],
      ], 'Sketch map • North ↑', `
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:repeat(3,56px);text-align:center;align-items:center;background:var(--accent-yellow-soft);border:1px solid var(--border-subtle);border-radius:var(--radius-md)">
          <strong style="grid-column:2;background:var(--accent-green-soft);color:var(--dark-blue);padding:8px;border-radius:var(--radius-md)">Park</strong>
          <strong style="grid-area:2/2;color:var(--accent-magenta)">■ School</strong>
          <strong style="grid-area:1/3/4/4;justify-self:center;writing-mode:vertical-rl;padding:12px 4px;background:var(--brand-mid);color:var(--dark-blue)">River</strong>
        </div>`),
    subjectSlide(9, 'Science', 'Science • Label Two Liquid Layers',
      'Show students a diagram of oil and water after the liquids have settled. Ask them to label the layers.',
      [
        ['First,', 'draw', 'a horizontal line', 'across the middle of the beaker'],
        ['Next,', 'write', '“oil”', 'above the line'],
        ['Finally,', 'write', '“water”', 'below the line'],
      ], 'Oil and water at rest', `
        <div style="width:60%;margin:20px auto 0;padding-top:22px;text-align:center;border:1px solid var(--brand-primary);border-top:0;border-radius:0 0 16px 16px;overflow:hidden;color:var(--dark-blue)">
          <div style="background:var(--accent-yellow);padding:24px"><strong>Oil</strong></div>
          <div style="background:var(--brand-mid);border-top:1px solid var(--dark-blue);padding:24px"><strong>Water</strong></div>
        </div>`),
    subjectSlide(10, 'English', 'English • Mark the Parts of a Sentence',
      'Write “Birds build nests.” on the board. Ask students to identify who acts, the action, and its object.',
      [
        ['First,', 'draw', 'a line', 'under the subject'],
        ['Then,', 'draw', 'a circle', 'around the verb'],
        ['Finally,', 'put', 'brackets', 'around the object'],
      ], 'Annotated sentence', `
        <div style="display:flex;justify-content:space-evenly;align-items:center;text-align:center;margin:42px 0;color:var(--dark-blue)">
          <div><strong style="text-decoration:underline;text-underline-offset:5px">Birds</strong><p class="pptx-body" style="margin-top:20px">subject</p></div>
          <div><strong style="border:1px solid var(--accent-magenta);border-radius:50%;padding:8px">build</strong><p class="pptx-body" style="margin-top:20px">verb</p></div>
          <div><strong>[nests].</strong><p class="pptx-body" style="margin-top:20px">object</p></div>
        </div>`),
    {
      num: 11,
      short: 'Teach It',
      title: 'Let Students Give the Instructions',
      subtitle: 'Choose a diagram from your subject. Keep it hidden from the student who will draw it.',
      render: () => `
        <div class="pptx-mini-stack">
          <div class="pptx-two-col">
            <div class="pptx-box pptx-box--soft">
              <div class="pptx-box-label">Teacher • Model and prompt</div>
              <p class="pptx-body">Model the first step. Ask students to identify the verb and the place phrase. Cover the model and give pairs a new diagram.</p>
              <p class="pptx-lead">“Which word tells us what to do? Which words tell us where?”</p>
            </div>
            <div class="pptx-box">
              <div class="pptx-box-label">Student A • Give three steps</div>
              <p class="pptx-body"><strong>First,</strong> draw ___ in the centre of ___.</p>
              <p class="pptx-body"><strong>Next,</strong> place ___ above ___.</p>
              <p class="pptx-body"><strong>Finally,</strong> write ___ beside ___.</p>
              <p class="pptx-body">Change the verbs and locations to fit your diagram.</p>
            </div>
          </div>
          <div class="pptx-box">
            <div class="pptx-box-label">Student B • Draw, compare, and ask</div>
            <p class="pptx-body">Follow the spoken steps. Compare the two diagrams. If a detail differs, ask “Where exactly should I put it?” Have your partner revise that step. Swap roles and try again.</p>
          </div>
        </div>`,
    },
    writingSlide(12, 'Geometry Practice', 'Write Instructions • Geometry',
      'Guide a classmate through this construction. Describe both endpoints and which half to shade.', [
        ['An empty square', square],
        ['A diagonal from the bottom left to the top right', square + diagonal],
        ['The upper left triangle is shaded', square + '<path d="M51 13H129L51 91Z" fill="var(--brand-primary)" stroke="none"/>' + diagonal],
      ], [
        ['First,', 'draw a square.'],
        ['Next,', 'draw a diagonal from the bottom left corner to the top right corner.'],
        ['Finally,', 'shade the triangle above the diagonal evenly.'],
      ]),
    writingSlide(13, 'Science Practice', 'Write Instructions • Plant a Seed',
      'Write a short procedure for a gardening club. Include an adverb to describe how to water the soil.', [
        ['A flowerpot filled with soil just below the rim', pot],
        ['A seed just below the soil surface', pot + seed],
        ['A few drops of water falling onto the soil', pot + seed + `
          <g fill="var(--brand-primary)" stroke="none">
            <path d="M72 20q-12 18 0 18t0-18M91 6q-12 18 0 18t0-18M109 20q-12 18 0 18t0-18"/>
          </g>`],
      ], [
        ['First,', 'fill the pot with soil to just below the rim.'],
        ['Next,', 'plant one seed just below the surface of the soil.'],
        ['Finally,', 'water the soil gently so the seed stays in place.'],
      ]),
    writingSlide(14, 'Graph Practice', 'Write Instructions • Compare Two Scores',
      'Help a partner recreate this graph without seeing it. Specify the scale, the categories and the height of each bar.', [
        ['Axes with categories A and B and a scale from zero to four in twos', axes],
        ['A bar for A reaches two', axes + barA],
        ['A second bar for B reaches four', axes + barA + '<rect x="110" y="24" width="30" height="59" fill="var(--accent-magenta)" stroke="none"/>'],
      ], [
        ['First,', 'draw the axes with A and B along the bottom and 0, 2 and 4 up the left side.'],
        ['Next,', 'draw a bar from 0 to 2 above A.'],
        ['Finally,', 'draw a bar of the same width from 0 to 4 above B.'],
      ]),
  ];

  window.CLASSTALK_ACADEMIC_DECKS = {
    'acad-def': {
      id: 'acad-def',
      kicker: 'Academic English • CALP',
      name: 'The Language of Definition',
      slides: DEFINITION_SLIDES,
    },
    'acad-desc': {
      id: 'acad-desc',
      kicker: 'Academic English • CALP',
      name: 'The Language of Description',
      slides: DESCRIPTION_SLIDES,
    },
    'acad-math': {
      id: 'acad-math',
      kicker: 'Academic English • CALP',
      name: 'The Language of Mathematical Operations',
      slides: MATH_SLIDES,
    },
    'acad-instruction': {
      id: 'acad-instruction',
      kicker: 'Academic English • CALP',
      name: 'The Language of Instruction',
      slides: INSTRUCTION_SLIDES,
    },
  };
})();
