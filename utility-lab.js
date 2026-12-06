
(() => {
  'use strict';

  /* =========================================
     SITANSHU UTILITY LAB — UPGRADED JS
     15 tools | Search | Filters | Carousel
     Favourites | Recent | Local processing
  ========================================= */

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const MAX_FILE = 25 * 1024 * 1024;
  const MAX_PDF_TEXT = 10 * 1024 * 1024;

  const cats = {
    documents: 'Documents & PDF',
    image: 'Image & Web',
    text: 'Text & Knowledge',
    productivity: 'Productivity'
  };

  const defs = [
    ['pdf-converter','▣','PDF Converter','documents','Turn supported images into a PDF, or export PDF pages as PNG images.'],
    ['pdf-merge','▤','PDF Merger & Splitter','documents','Reorder and merge PDF files, or extract selected page ranges.'],
    ['pdf-editor','✎','PDF Editor','documents','Add visible annotations, highlights, and page numbers.'],
    ['file-converter','⇄','File Converter','documents','Convert supported text and image formats.'],
    ['compressor','◉','File Compressor','documents','Compress images, re-save PDFs, or create ZIP archives.'],
    ['image-resizer','▧','Image Resizer','image','Resize, crop, preview, and export images.'],
    ['url-shortener','↗','URL Shortener','image','Create short links using your configured backend.'],
    ['qr-generator','▦','QR Code Generator','image','Create QR codes for text, links, or Wi-Fi.'],
    ['ip-lookup','◎','IP Address Lookup','image','Look up a manually supplied IP address.'],
    ['summarizer','≡','Summariser','text','Summarise pasted text or text-based PDFs.'],
    ['unit-converter','⇌','Unit Converter','text','Convert common measurement and data units.'],
    ['word-counter','¶','Word Counter','text','Live word, character, sentence, and reading-time counts.'],
    ['pomodoro','◷','Pomodoro Timer','productivity','Focus and break sessions with custom durations.'],
    ['flashcards','▱','Flashcards','productivity','Create decks, flip cards, and track progress.'],
    ['todo','✓','To-do List','productivity','Create, prioritize, edit, and complete tasks.']
  ].map(([id,icon,name,category,description]) => ({
    id, icon, name, category, description
  }));

  const $grid = $('#toolGrid');
  const $view = $('#toolView');
  const $content = $('#toolContent');
  const $status = $('#toolStatus');
  const $out = $('#toolOutput');

  // The HTML may use either id="directory" or class="directory".
  const $directory = $('#directory') || $('.directory');

  let active = null;
  let files = [];
  let currentQR = null;
  let flashIndex = 0;
  let flashFlipped = false;

  let timerInterval = null;
  let timerEnd = 0;
  let timerRemaining = 0;
  let timerMode = 'focus';
  let timerSessions = 0;

  let carouselFrame = 0;
  let timerVisibilityHandler = null;

  /* =========================================
     STORAGE
  ========================================= */

  const read = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      setStatus('Browser storage is unavailable or full.', 'error');
      return false;
    }
  };

  const favorites = () => {
    const value = read('utilityLabFavorites', []);
    return Array.isArray(value) ? value : [];
  };

  const recentTools = () => {
    const value = read('utilityLabRecent', []);
    return Array.isArray(value) ? value : [];
  };

  /* =========================================
     GENERAL HELPERS
  ========================================= */

  const safe = value =>
    String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));

  function setStatus(message, type = '') {
    if (!$status) return;
    $status.textContent = message;
    $status.className = `status ${type}`;
  }

  function statusError(error) {
    setStatus(
      error?.message || 'Something went wrong. Check the input and try again.',
      'error'
    );
  }

  function clearOutput() {
    if (!$out) return;
    $out.replaceChildren();
    $out.hidden = true;
  }

  function output(title = 'Result') {
    $out.hidden = false;
    $out.replaceChildren();

    const heading = document.createElement('h3');
    heading.textContent = title;
    $out.append(heading);

    return $out;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = name;
    link.className = 'download';
    link.textContent = `Download ${name}`;

    link.addEventListener('click', () => {
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }, { once: true });

    $out.append(link);
  }

  function field(label, control, full = false) {
    return `<div class="field${full ? ' full' : ''}">
      <label>${label}</label>${control}
    </div>`;
  }

  function fileInput(id, accept, multiple = false) {
    return `<input id="${id}" type="file" accept="${accept}" ${multiple ? 'multiple' : ''}>`;
  }

  function button(id, label, primary = true) {
    return `<button class="button ${primary ? 'primary' : ''}"
      type="button" id="${id}">${label}</button>`;
  }

  function action(html) {
    return `<div class="actions">${html}</div>`;
  }

  function pdfLib() {
    if (!window.PDFLib) {
      throw Error('PDF library failed to load. Check your internet connection.');
    }
    return window.PDFLib;
  }

  function isPdf(file) {
    return !!file &&
      (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) &&
      file.size <= MAX_FILE;
  }

  function checkedFiles(input, validator = null) {
    const selected = [...(input?.files || [])];

    if (!selected.length) {
      throw Error('Choose at least one file.');
    }

    for (const file of selected) {
      if (file.size > MAX_FILE) {
        throw Error(`${file.name} exceeds the 25 MB limit.`);
      }

      if (validator && !validator(file)) {
        throw Error(`Unsupported file type: ${file.name}`);
      }
    }

    return selected;
  }

  async function pdfBytes(file) {
    if (!isPdf(file)) {
      throw Error('Choose a valid PDF under 25 MB.');
    }

    return new Uint8Array(await file.arrayBuffer());
  }

  function canvasBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(Error('Could not export this image format.'));
      }, type, quality);
    });
  }

  function bytesDownload(bytes, name, type = 'application/pdf') {
    download(new Blob([bytes], { type }), name);
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };

      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(Error('Could not decode this image.'));
      };

      image.src = url;
    });
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function makeStats(original, result) {
    const box = document.createElement('div');
    box.className = 'stats';

    const values = [
      ['Original size', formatBytes(original)],
      ['Output size', formatBytes(result)],
      ['Size change', original
        ? `${((1 - result / original) * 100).toFixed(1)}%`
        : '—']
    ];

    values.forEach(([label, value]) => {
      const item = document.createElement('div');
      item.className = 'stat';

      const strong = document.createElement('strong');
      strong.textContent = value;

      item.append(strong, document.createTextNode(label));
      box.append(item);
    });

    return box;
  }

  /* =========================================
     TOOL TEMPLATES
  ========================================= */

  const templates = {
    'pdf-converter': () => `
      <p>Local processing. Maximum file size: 25 MB.
      Supports PNG/JPEG to PDF and PDF page to PNG.</p>
      <div class="form-grid">
        ${field('Source file', fileInput('sourceFile', '.pdf,image/png,image/jpeg'))}
        ${field('Action', `<select id="pdfAction">
          <option value="image-pdf">Image → PDF</option>
          <option value="pdf-image">PDF page → PNG</option>
        </select>`)}
        ${field('PDF page number', `<input id="pageNumber" type="number" min="1" value="1">`)}
      </div>
      ${action(button('convert', 'Convert'))}
    `,

    'pdf-merge': () => `
      <p>Select PDFs and arrange their order before merging.
      You can also extract selected page ranges.</p>
      ${field('PDF files', fileInput('pdfFiles', '.pdf', true), true)}
      <div class="list" id="pdfFileList"></div>
      <div class="form-grid">
        ${field('Operation', `<select id="pdfMode">
          <option value="merge">Merge all PDFs</option>
          <option value="split">Extract page range from first PDF</option>
        </select>`)}
        ${field('Page range', `<input id="pageRange" placeholder="1-3,5">`)}
      </div>
      ${action(button('processPdf', 'Create PDF'))}
    `,

    'pdf-editor': () => `
      <p>Add overlay annotations. This does not edit or remove
      the original PDF text.</p>
      ${field('PDF file', fileInput('editorFile', '.pdf'), true)}
      <div class="form-grid">
        ${field('Annotation', `<select id="annotationType">
          <option value="text">Add text</option>
          <option value="highlight">Add highlight rectangle</option>
          <option value="numbers">Add page numbers</option>
        </select>`)}
        ${field('Target page', `<input id="editPage" type="number" min="1" value="1">`)}
        ${field('Annotation text', `<input id="annotationText" maxlength="200" placeholder="Your note">`)}
        ${field('Position (PDF points)', `
          <div class="inline-controls">
            <input id="posX" type="number" value="48" aria-label="X coordinate">
            <input id="posY" type="number" value="48" aria-label="Y coordinate">
          </div>`)}
      </div>
      ${action(button('editPdf', 'Apply annotation and download'))}
      <div id="pdfPreview" class="hint"></div>
    `,

    'file-converter': () => `
      <p>Supported: TXT, MD, CSV, JSON interchange and
      PNG, JPEG, WebP image conversion.</p>
      ${field('Input file', fileInput('convertFile',
        '.txt,.md,.csv,.json,.png,.jpg,.jpeg,.webp'), true)}
      <div class="form-grid">
        ${field('Output format', `<select id="outputFormat">
          <option>txt</option><option>md</option><option>json</option>
          <option>csv</option><option>png</option><option>jpg</option>
          <option>webp</option>
        </select>`)}
      </div>
      ${action(button('convertFileBtn', 'Convert file'))}
    `,

    'compressor': () => `
      <p>Compress images, re-save PDFs, or create ZIP archives.
      Results depend on the source file.</p>
      <div class="form-grid">
        ${field('Files', fileInput('compressFiles', 'image/*,.pdf', true))}
        ${field('Operation', `<select id="compressMode">
          <option value="image">Compress image</option>
          <option value="pdf">Optimize/re-save PDF</option>
          <option value="zip">Create ZIP archive</option>
        </select>`)}
        ${field('Image quality', `
          <input id="quality" type="range" min="35" max="95" value="75">
          <span id="qualityValue">75%</span>`)}
      </div>
      ${action(button('compress', 'Process'))}
    `,

    'image-resizer': () => `
      <p>Resize and crop images locally in your browser.</p>
      ${field('Image file', fileInput('imageFile', 'image/*'), true)}
      <div class="form-grid">
        ${field('Width (px)', `<input id="width" type="number" min="1" max="10000" value="800">`)}
        ${field('Height (px)', `<input id="height" type="number" min="1" max="10000" value="600">`)}
        ${field('Export format', `<select id="imageFormat">
          <option value="image/jpeg">JPG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>`)}
        ${field('Image quality', `<input id="imageQuality" type="range" min="30" max="100" value="85">`)}
        <div class="field full">
          <label class="check"><input type="checkbox" id="keepRatio" checked> Maintain aspect ratio</label>
          <label class="check"><input type="checkbox" id="cropImage"> Center-crop to fill dimensions</label>
        </div>
      </div>
      <div id="imagePreview"></div>
      ${action(button('resizeImage', 'Resize and preview'))}
    `,

    'url-shortener': () => `
      <p>A shortener backend is required. Configure
      <code>window.UTILITY_LAB_CONFIG.shortenerEndpoint</code>
      before using this tool.</p>
      ${field('Long URL', `<input id="longUrl" type="url" placeholder="https://example.com/your-link">`, true)}
      ${action(button('shorten', 'Create short link'))}
      <p class="hint">Your URL is sent to your configured shortener service.</p>
    `,

    'qr-generator': () => `
      <div class="form-grid">
        ${field('QR contents', `<select id="qrType">
          <option value="text">Text or URL</option>
          <option value="wifi">Wi-Fi network</option>
        </select>`)}
        ${field('Foreground color', `<input id="qrColor" type="color" value="#07152b">`)}
        ${field('Text / URL', `<textarea id="qrText" placeholder="https://example.com"></textarea>`, true)}
        ${field('Wi-Fi name', `<input id="wifiName" placeholder="Network name">`)}
        ${field('Password', `<input id="wifiPassword" type="password">`)}
        ${field('Security', `<select id="wifiSecurity">
          <option>WPA</option><option>WEP</option>
          <option value="nopass">Open (no password)</option>
        </select>`)}
      </div>
      <div id="qrPreview"></div>
      ${action(button('makeQR', 'Generate QR code'))}
      <p class="hint">PNG export is available.</p>
    `,

    'ip-lookup': () => `
      <p>Enter an IP address manually. This tool does not
      automatically collect visitor IP addresses.</p>
      ${field('IPv4 or IPv6 address',
        `<input id="ipAddress" placeholder="203.0.113.1">`, true)}
      ${action(button('lookupIp', 'Look up IP'))}
    `,

    'summarizer': () => `
      <p>Local extractive summary works without an AI API.
      An optional secure backend can provide AI summaries.</p>
      <div class="form-grid">
        ${field('Input text', `<textarea id="summaryText" placeholder="Paste text to summarize…"></textarea>`, true)}
        ${field('Optional PDF', fileInput('summaryPdf', '.pdf'))}
        ${field('Summary length', `<select id="summaryLength">
          <option value="short">Short</option>
          <option value="detailed">Detailed</option>
        </select>`)}
      </div>
      ${action(button('summarize', 'Summarise locally'),
        button('summarizeAI', 'Use configured AI', false))}
    `,

    'unit-converter': () => `
      <div class="form-grid">
        ${field('Category', `<select id="unitCategory">
          <option>Length</option><option>Mass</option>
          <option>Temperature</option><option>Speed</option>
          <option>Area</option><option>Volume</option>
          <option>Time</option><option>Data storage</option>
        </select>`)}
        ${field('Amount', `<input id="unitValue" type="number" value="1" step="any">`)}
        ${field('From', `<select id="unitFrom"></select>`)}
        ${field('To', `<select id="unitTo"></select>`)}
      </div>
      <p id="unitResult" class="hint" aria-live="polite"></p>
    `,

    'word-counter': () => `
      <p>All counting happens locally.</p>
      ${field('Text', `<textarea id="wordText" placeholder="Start typing or paste your text…"></textarea>`, true)}
      <div class="stats" id="wordStats"></div>
      ${action(button('copyText', 'Copy text', false),
        button('clearText', 'Clear', false))}
    `,

    'pomodoro': () => `
      <p>Focus and break timer with custom durations.</p>
      <div class="form-grid">
        ${field('Focus (minutes)', `<input id="focusMinutes" type="number" min="1" max="180" value="25">`)}
        ${field('Short break (minutes)', `<input id="shortMinutes" type="number" min="1" max="60" value="5">`)}
        ${field('Long break (minutes)', `<input id="longMinutes" type="number" min="1" max="120" value="15">`)}
        ${field('Long break every sessions', `<input id="longEvery" type="number" min="2" max="12" value="4">`)}
        <label class="check"><input type="checkbox" id="soundEnabled"> Play sound at end</label>
      </div>
      <div class="timer-display" id="timerDisplay">25:00</div>
      <p id="timerMode" class="hint" style="text-align:center">Focus · 0 sessions completed</p>
      ${action(
        button('timerStart', 'Start'),
        button('timerPause', 'Pause', false),
        button('timerReset', 'Reset', false),
        button('timerModeBtn', 'Switch mode', false)
      )}
    `,

    'flashcards': () => `
      <p>Your cards are saved on this device.</p>
      <div class="form-grid">
        ${field('Question', `<input id="cardQuestion" maxlength="500" placeholder="Question">`)}
        ${field('Answer', `<input id="cardAnswer" maxlength="1000" placeholder="Answer">`)}
      </div>
      ${action(button('addCard', 'Add card'))}
      <div class="flash-card" id="flashCard" role="button" tabindex="0">
        Add a question and answer to start.
      </div>
      <p id="flashCount" class="hint"></p>
      ${action(
        button('flashPrev', '← Previous', false),
        button('flashFlip', 'Flip'),
        button('flashNext', 'Next →', false),
        button('markKnown', 'I know this', false),
        button('markReview', 'Needs revision', false),
        button('deleteCard', 'Delete card', false)
      )}
      <div class="hint" id="flashMark"></div>
    `,

    'todo': () => `
      <div class="form-grid">
        ${field('Task', `<input id="todoText" maxlength="250" placeholder="What needs doing?">`)}
        ${field('Priority', `<select id="todoPriority">
          <option value="normal">Normal</option>
          <option value="high">High</option>
          <option value="low">Low</option>
        </select>`)}
        ${field('Due date', `<input id="todoDue" type="date">`)}
        ${field('Filter', `<select id="todoFilter">
          <option value="all">All tasks</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>`)}
      </div>
      ${action(button('addTodo', 'Add task'))}
      <p id="todoCount" class="hint"></p>
      <div id="todoList" class="list"></div>
      ${action(button('clearCompleted', 'Clear completed', false))}
    `
  };

  /* =========================================
     RECENT TOOLS AND FAVOURITES
  ========================================= */

  function remember(id) {
    const updated = recentTools().filter(item => item !== id);
    updated.unshift(id);
    save('utilityLabRecent', updated.slice(0, 5));
    drawRecent();
  }

  function drawRecent() {
    const section = $('#recentSection');
    const list = $('#recentList');

    if (!section || !list) return;

    const ids = recentTools();
    const valid = ids.filter(id => defs.some(tool => tool.id === id));

    if (!valid.length) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    list.replaceChildren();

    valid.forEach(id => {
      const tool = defs.find(item => item.id === id);
      const btn = document.createElement('button');

      btn.type = 'button';
      btn.className = 'button';
      btn.textContent = `${tool.icon} ${tool.name}`;
      btn.addEventListener('click', () => openTool(id));

      list.append(btn);
    });
  }

  function toggleFavorite(id) {
    let fav = favorites();

    fav = fav.includes(id)
      ? fav.filter(item => item !== id)
      : [...fav, id];

    save('utilityLabFavorites', fav);
    drawCards();

    if (active?.id === id) {
      const btn = $('#favoriteToggle');
      btn.textContent = fav.includes(id) ? '★' : '☆';
      btn.setAttribute('aria-pressed', String(fav.includes(id)));
    }
  }

  /* =========================================
     TOOL CAROUSEL
  ========================================= */

  function setupToolCarousel() {
    if (!$grid) return;

    $grid.classList.add('tools-card-carousel');

    let controls = $('.utility-carousel-controls');

    if (!controls) {
      controls = document.createElement('div');
      controls.className = 'tools-carousel-controls utility-carousel-controls';

      controls.innerHTML = `
        <span class="carousel-hint">Swipe or use arrows</span>
        <button type="button" data-direction="-1" aria-label="Previous tools">←</button>
        <button type="button" data-direction="1" aria-label="Next tools">→</button>
      `;

      $grid.parentElement.insertBefore(controls, $grid);
    }

    controls.addEventListener('click', event => {
      const btn = event.target.closest('button[data-direction]');
      if (!btn) return;

      const cards = $$('.tool-card:not([hidden])', $grid);
      if (!cards.length) return;

      const first = cards[0];
      const gap = parseFloat(getComputedStyle($grid).columnGap) || 14;
      const step = first.getBoundingClientRect().width + gap;

      $grid.scrollBy({
        left: Number(btn.dataset.direction) * step,
        behavior: reducedMotion() ? 'auto' : 'smooth'
      });
    });

    $grid.addEventListener('scroll', scheduleCarouselUpdate, { passive: true });
    window.addEventListener('resize', scheduleCarouselUpdate, { passive: true });

    updateCarousel();
  }

  function reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scheduleCarouselUpdate() {
    if (carouselFrame) return;

    carouselFrame = requestAnimationFrame(() => {
      carouselFrame = 0;
      updateCarousel();
    });
  }

  function updateCarousel() {
    if (!$grid) return;

    const cards = $$('.tool-card:not([hidden])', $grid);
    const controls = $('.utility-carousel-controls');

    if (!cards.length) {
      if (controls) controls.hidden = true;
      return;
    }

    if (controls) controls.hidden = cards.length < 2;

    const center = $grid.getBoundingClientRect().left + $grid.clientWidth / 2;
    let closest = null;
    let distance = Infinity;

    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const delta = Math.abs(rect.left + rect.width / 2 - center);

      if (delta < distance) {
        distance = delta;
        closest = card;
      }
    });

    cards.forEach(card => {
      card.classList.toggle('is-active', card === closest);
    });
  }

  /* =========================================
     DRAW TOOL CARDS
  ========================================= */

  function drawCards() {
    if (!$grid) return;

    const search = ($('#toolSearch')?.value || '').trim().toLowerCase();
    const filter = $('.filter.active')?.dataset.filter || 'all';
    const fav = favorites();

    const results = defs.filter(tool => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'favorites' && fav.includes(tool.id)) ||
        filter === tool.category;

      const searchable =
        `${tool.name} ${tool.description} ${cats[tool.category]}`.toLowerCase();

      return matchesFilter && searchable.includes(search);
    });

    $grid.replaceChildren();

    results.forEach(tool => {
      const article = document.createElement('article');
      const isFav = fav.includes(tool.id);

      article.className = 'tool-card';
      article.tabIndex = 0;
      article.setAttribute('role', 'button');
      article.setAttribute('aria-label', `Open ${tool.name}`);

      article.innerHTML = `
        <button class="card-fav" type="button"
          aria-label="Favourite ${safe(tool.name)}"
          aria-pressed="${isFav}">
          ${isFav ? '★' : '☆'}
        </button>

        <div class="card-top">
          <span class="tool-icon" aria-hidden="true">${safe(tool.icon)}</span>
          <h3>${safe(tool.name)}</h3>
        </div>

        <p>${safe(tool.description)}</p>
        <span class="card-category">${safe(cats[tool.category])}</span>
      `;

      article.addEventListener('click', event => {
        if (event.target.closest('.card-fav')) return;
        openTool(tool.id);
      });

      article.addEventListener('keydown', event => {
        if (event.target !== article) return;

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openTool(tool.id);
        }
      });

      $('.card-fav', article).addEventListener('click', event => {
        event.stopPropagation();
        toggleFavorite(tool.id);
      });

      $grid.append(article);
    });

    const empty = $('#emptyState');
    if (empty) empty.hidden = results.length > 0;

    const count = $('#resultCount');
    if (count) {
      count.textContent = `${results.length} ${results.length === 1 ? 'tool' : 'tools'}`;
    }

    requestAnimationFrame(updateCarousel);
  }

  /* =========================================
     OPEN AND CLOSE TOOLS
  ========================================= */

  function openTool(id) {
    active = defs.find(tool => tool.id === id);
    if (!active) return;

    files = [];
    clearOutput();
    setStatus('');

    $('#toolTitle').textContent = active.name;
    $('#toolDescription').textContent = active.description;
    $('#toolCategory').textContent = cats[active.category];

    $view.hidden = false;

    if ($directory) $directory.hidden = true;

    const fav = favorites().includes(id);
    $('#favoriteToggle').textContent = fav ? '★' : '☆';
    $('#favoriteToggle').setAttribute('aria-pressed', String(fav));

    $content.innerHTML = templates[id]();

    remember(id);
    bindTool(id);

    window.scrollTo({
      top: $view.getBoundingClientRect().top + window.scrollY - 88,
      behavior: reducedMotion() ? 'auto' : 'smooth'
    });
  }

  function closeTool() {
    $view.hidden = true;
    if ($directory) $directory.hidden = false;

    clearOutput();
    setStatus('');

    window.scrollTo({
      top: 0,
      behavior: reducedMotion() ? 'auto' : 'smooth'
    });
  }

  /* =========================================
     PDF PAGE RANGE
  ========================================= */

  function parseRanges(value, total) {
    if (!value.trim()) {
      throw Error('Enter a page range, for example 1-3,5.');
    }

    const pages = new Set();

    for (const part of value.split(',')) {
      const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);

      if (!match) {
        throw Error('Use page ranges such as 1-3,5.');
      }

      const start = Number(match[1]);
      const end = Number(match[2] || match[1]);

      if (start < 1 || end < start || end > total) {
        throw Error(`Page range must be between 1 and ${total}.`);
      }

      for (let page = start; page <= end; page++) {
        pages.add(page - 1);
      }
    }

    return [...pages];
  }

  /* =========================================
     TOOL EVENT BINDINGS
  ========================================= */

  function bindTool(id) {

    /* ---------- PDF CONVERTER ---------- */

    if (id === 'pdf-converter') {
      $('#convert').onclick = async () => {
        try {
          clearOutput();

          const file = $('#sourceFile').files[0];
          if (!file) throw Error('Choose an image or PDF.');
          if (file.size > MAX_FILE) throw Error('File exceeds 25 MB.');

          setStatus('Processing locally…');

          const mode = $('#pdfAction').value;

          if (mode === 'image-pdf') {
            if (!['image/png', 'image/jpeg'].includes(file.type)) {
              throw Error('Image to PDF supports PNG and JPEG only.');
            }

            const p = pdfLib();
            const doc = await p.PDFDocument.create();
            const bytes = new Uint8Array(await file.arrayBuffer());

            const image = file.type === 'image/png'
              ? await doc.embedPng(bytes)
              : await doc.embedJpg(bytes);

            const page = doc.addPage([image.width, image.height]);

            page.drawImage(image, {
              x: 0, y: 0,
              width: image.width,
              height: image.height
            });

            bytesDownload(
              await doc.save(),
              file.name.replace(/\.[^.]+$/, '') + '.pdf'
            );
          } else {
            if (!isPdf(file)) throw Error('Choose a PDF.');
            if (!window.pdfjsLib) throw Error('PDF rendering library failed to load.');

            const doc = await pdfjsLib.getDocument({
              data: await pdfBytes(file)
            }).promise;

            const number = Number($('#pageNumber').value);

            if (!Number.isInteger(number) || number < 1 || number > doc.numPages) {
              throw Error(`Page must be between 1 and ${doc.numPages}.`);
            }

            const page = await doc.getPage(number);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            await page.render({
              canvasContext: context,
              viewport
            }).promise;

            const blob = await canvasBlob(canvas, 'image/png');

            download(blob, `page-${number}.png`);

            const preview = document.createElement('img');
            preview.src = URL.createObjectURL(blob);
            preview.alt = `PDF page ${number} preview`;

            output('Page preview').append(preview);
          }

          setStatus('Done. File processed in your browser.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- PDF MERGER AND SPLITTER ---------- */

    if (id === 'pdf-merge') {
      $('#pdfFiles').onchange = () => {
        try {
          files = checkedFiles(
            $('#pdfFiles'),
            file => file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
          );

          drawPdfFiles();
          setStatus(`${files.length} PDF file(s) selected.`, 'success');
        } catch (error) {
          files = [];
          statusError(error);
        }
      };

      function drawPdfFiles() {
        const list = $('#pdfFileList');
        list.replaceChildren();

        files.forEach((file, index) => {
          const row = document.createElement('div');
          row.className = 'list-row';

          const label = document.createElement('span');
          label.textContent = `${index + 1}. ${file.name} (${formatBytes(file.size)})`;
          row.append(label);

          [-1, 1].forEach(direction => {
            const btn = document.createElement('button');
            btn.className = 'button';
            btn.type = 'button';
            btn.textContent = direction < 0 ? '↑' : '↓';
            btn.disabled = index + direction < 0 || index + direction >= files.length;

            btn.onclick = () => {
              [files[index], files[index + direction]] =
                [files[index + direction], files[index]];

              drawPdfFiles();
            };

            row.append(btn);
          });

          list.append(row);
        });
      }

      $('#processPdf').onclick = async () => {
        try {
          if (!files.length) throw Error('Select PDF files.');

          setStatus('Processing PDFs locally…');

          const p = pdfLib();
          const result = await p.PDFDocument.create();

          if ($('#pdfMode').value === 'merge') {
            for (const file of files) {
              const source = await p.PDFDocument.load(await pdfBytes(file));
              const pages = await result.copyPages(source, source.getPageIndices());
              pages.forEach(page => result.addPage(page));
            }
          } else {
            const source = await p.PDFDocument.load(await pdfBytes(files[0]));
            const indexes = parseRanges($('#pageRange').value, source.getPageCount());
            const pages = await result.copyPages(source, indexes);
            pages.forEach(page => result.addPage(page));
          }

          if (!result.getPageCount()) throw Error('No pages selected.');

          bytesDownload(
            await result.save(),
            $('#pdfMode').value === 'merge' ? 'merged.pdf' : 'extracted-pages.pdf'
          );

          setStatus('PDF created successfully.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- PDF EDITOR ---------- */

    if (id === 'pdf-editor') {
      $('#editorFile').onchange = async () => {
        try {
          const file = $('#editorFile').files[0];
          if (!file) return;

          const bytes = await pdfBytes(file);
          const frame = document.createElement('iframe');

          frame.title = 'PDF preview';
          frame.src = URL.createObjectURL(
            new Blob([bytes], { type: 'application/pdf' })
          );

          frame.style.cssText =
            'width:100%;height:420px;border:1px solid var(--line);border-radius:10px';

          $('#pdfPreview').replaceChildren(frame);
        } catch (error) {
          statusError(error);
        }
      };

      $('#editPdf').onclick = async () => {
        try {
          const file = $('#editorFile').files[0];
          if (!file) throw Error('Choose a PDF.');

          const p = pdfLib();
          const doc = await p.PDFDocument.load(await pdfBytes(file));
          const pages = doc.getPages();

          const mode = $('#annotationType').value;
          const number = Number($('#editPage').value);
          const x = Number($('#posX').value);
          const y = Number($('#posY').value);

          if (!Number.isInteger(number) || number < 1 || number > pages.length) {
            throw Error(`Page must be between 1 and ${pages.length}.`);
          }

          if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) {
            throw Error('Enter valid non-negative coordinates.');
          }

          if (mode === 'numbers') {
            pages.forEach((page, index) => {
              const size = page.getSize();

              page.drawText(String(index + 1), {
                x: size.width - 42,
                y: 20,
                size: 10,
                color: p.rgb(0.2, 0.2, 0.2)
              });
            });
          } else {
            const page = pages[number - 1];

            if (x >= page.getWidth() || y >= page.getHeight()) {
              throw Error('Position is outside the selected page.');
            }

            if (mode === 'text') {
              const text = $('#annotationText').value.trim();
              if (!text) throw Error('Enter annotation text.');

              page.drawText(text, {
                x, y,
                size: 14,
                color: p.rgb(0.05, 0.12, 0.25),
                maxWidth: page.getWidth() - x - 20
              });
            } else {
              page.drawRectangle({
                x, y,
                width: Math.min(170, page.getWidth() - x),
                height: 22,
                color: p.rgb(1, 0.86, 0.12),
                opacity: 0.32,
                borderWidth: 0
              });
            }
          }

          bytesDownload(
            await doc.save(),
            file.name.replace(/\.pdf$/i, '') + '-annotated.pdf'
          );

          setStatus('Annotation added as an overlay.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- FILE CONVERTER ---------- */

    if (id === 'file-converter') {
      $('#convertFileBtn').onclick = async () => {
        try {
          const file = $('#convertFile').files[0];
          if (!file) throw Error('Choose a file.');
          if (file.size > MAX_FILE) throw Error('File exceeds 25 MB.');

          const extension = (file.name.split('.').pop() || '').toLowerCase();
          const target = $('#outputFormat').value;

          const textTypes = ['txt', 'md', 'csv', 'json'];
          const imageTypes = ['png', 'jpg', 'jpeg', 'webp'];

          if (textTypes.includes(extension) && textTypes.includes(target)) {
            const text = await file.text();

            if (extension === 'json') JSON.parse(text);
            if (target === 'json') JSON.parse(text);

            const mime = target === 'json'
              ? 'application/json'
              : target === 'csv'
                ? 'text/csv'
                : 'text/plain';

            download(
              new Blob([text], { type: mime }),
              file.name.replace(/\.[^.]+$/, '') + '.' + target
            );

            setStatus('Text file exported successfully.', 'success');
          } else if (imageTypes.includes(extension) && imageTypes.includes(target)) {
            const image = await loadImage(file);
            const canvas = document.createElement('canvas');

            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            canvas.getContext('2d').drawImage(image, 0, 0);

            const mime = target === 'jpg' || target === 'jpeg'
              ? 'image/jpeg'
              : `image/${target}`;

            const blob = await canvasBlob(canvas, mime, 0.9);
            const ext = target === 'jpeg' ? 'jpg' : target;

            download(
              blob,
              file.name.replace(/\.[^.]+$/, '') + '.' + ext
            );

            setStatus('Image converted successfully.', 'success');
          } else {
            throw Error('Unsupported conversion combination.');
          }
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- FILE COMPRESSOR ---------- */

    if (id === 'compressor') {
      $('#quality').oninput = () => {
        $('#qualityValue').textContent = $('#quality').value + '%';
      };

      $('#compress').onclick = async () => {
        try {
          const selected = checkedFiles($('#compressFiles'));
          const mode = $('#compressMode').value;

          clearOutput();
          const box = output('Compression results');

          if (mode === 'zip') {
            if (!window.JSZip) throw Error('ZIP library failed to load.');

            const zip = new JSZip();
            selected.forEach(file => zip.file(file.name, file));

            const blob = await zip.generateAsync({
              type: 'blob',
              compression: 'DEFLATE',
              compressionOptions: { level: 6 }
            });

            box.append(makeStats(
              selected.reduce((total, file) => total + file.size, 0),
              blob.size
            ));

            download(blob, 'utility-lab-files.zip');
            setStatus('ZIP archive created.', 'success');
            return;
          }

          if (selected.length !== 1) {
            throw Error('Choose exactly one file for image or PDF processing.');
          }

          const file = selected[0];
          let blob;

          if (mode === 'image') {
            if (!file.type.startsWith('image/')) {
              throw Error('Image mode accepts images only.');
            }

            const image = await loadImage(file);
            const canvas = document.createElement('canvas');

            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            canvas.getContext('2d').drawImage(image, 0, 0);

            const type = file.type === 'image/png'
              ? 'image/png'
              : 'image/jpeg';

            blob = await canvasBlob(
              canvas,
              type,
              Number($('#quality').value) / 100
            );

            download(
              blob,
              file.name.replace(/\.[^.]+$/, '-compressed') +
                (type === 'image/png' ? '.png' : '.jpg')
            );
          } else {
            if (!isPdf(file)) throw Error('Choose a valid PDF.');

            const p = pdfLib();
            const doc = await p.PDFDocument.load(await pdfBytes(file));

            blob = new Blob([
              await doc.save({ useObjectStreams: true })
            ], { type: 'application/pdf' });

            download(
              blob,
              file.name.replace(/\.pdf$/i, '-optimized.pdf')
            );
          }

          box.append(makeStats(file.size, blob.size));

          setStatus(
            'Complete. Compare the original and output sizes.',
            'success'
          );
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- IMAGE RESIZER ---------- */

    if (id === 'image-resizer') {
      let image = null;

      $('#imageFile').onchange = async () => {
        try {
          const file = $('#imageFile').files[0];
          if (!file) return;

          if (file.size > MAX_FILE) throw Error('Image exceeds 25 MB.');
          if (!file.type.startsWith('image/')) throw Error('Choose an image.');

          image = await loadImage(file);

          $('#width').value = image.naturalWidth;
          $('#height').value = image.naturalHeight;
          $('#width').dataset.ratio = image.naturalWidth / image.naturalHeight;

          const preview = document.createElement('img');
          preview.className = 'preview-image';
          preview.src = URL.createObjectURL(file);
          preview.alt = 'Original image preview';

          $('#imagePreview').replaceChildren(preview);
        } catch (error) {
          image = null;
          statusError(error);
        }
      };

      $('#width').oninput = () => {
        if (image && $('#keepRatio').checked) {
          $('#height').value = Math.round(
            Number($('#width').value) / Number($('#width').dataset.ratio)
          );
        }
      };

      $('#height').oninput = () => {
        if (image && $('#keepRatio').checked) {
          $('#width').value = Math.round(
            Number($('#height').value) * Number($('#width').dataset.ratio)
          );
        }
      };

      $('#resizeImage').onclick = async () => {
        try {
          if (!image) throw Error('Choose an image first.');

          const width = Number($('#width').value);
          const height = Number($('#height').value);

          if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width < 1 || height < 1 ||
            width > 10000 || height > 10000
          ) {
            throw Error('Dimensions must be integers from 1 to 10,000.');
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext('2d');

          if ($('#cropImage').checked) {
            const scale = Math.max(
              width / image.naturalWidth,
              height / image.naturalHeight
            );

            const sourceWidth = width / scale;
            const sourceHeight = height / scale;

            context.drawImage(
              image,
              (image.naturalWidth - sourceWidth) / 2,
              (image.naturalHeight - sourceHeight) / 2,
              sourceWidth,
              sourceHeight,
              0, 0, width, height
            );
          } else {
            context.drawImage(image, 0, 0, width, height);
          }

          const blob = await canvasBlob(
            canvas,
            $('#imageFormat').value,
            Number($('#imageQuality').value) / 100
          );

          clearOutput();

          const box = output('Resized image preview');
          const preview = document.createElement('img');

          preview.src = URL.createObjectURL(blob);
          preview.alt = 'Resized image preview';

          box.append(preview);

          const extension = blob.type === 'image/jpeg'
            ? 'jpg'
            : blob.type.split('/')[1];

          download(blob, `resized.${extension}`);

          setStatus('Image resized successfully.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- URL SHORTENER ---------- */

    if (id === 'url-shortener') {
      $('#shorten').onclick = async () => {
        try {
          const raw = $('#longUrl').value.trim();
          let url;

          try {
            url = new URL(raw);
          } catch {
            throw Error('Enter a complete valid URL.');
          }

          if (!['http:', 'https:'].includes(url.protocol)) {
            throw Error('Only HTTP and HTTPS URLs are accepted.');
          }

          const endpoint = window.UTILITY_LAB_CONFIG?.shortenerEndpoint;

          if (!endpoint) {
            throw Error('Shortener backend is not configured.');
          }

          const target = new URL(endpoint, location.href);

          if (location.protocol === 'https:' && target.protocol !== 'https:') {
            throw Error('Shortener endpoint must use HTTPS.');
          }

          setStatus('Saving URL…');

          const response = await fetch(target, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: url.href })
          });

          if (!response.ok) {
            throw Error(`Shortener service returned ${response.status}.`);
          }

          const data = await response.json();

          if (typeof data.shortUrl !== 'string') {
            throw Error('Service did not confirm a short URL.');
          }

          const shortUrl = new URL(data.shortUrl, target);

          if (!['http:', 'https:'].includes(shortUrl.protocol)) {
            throw Error('Invalid short URL returned by service.');
          }

          const box = output('Short link stored');

          const link = document.createElement('a');
          link.href = shortUrl.href;
          link.textContent = shortUrl.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';

          box.append(link);

          const copy = document.createElement('button');
          copy.className = 'button';
          copy.textContent = 'Copy link';

          copy.onclick = () => {
            navigator.clipboard.writeText(shortUrl.href)
              .then(() => setStatus('Copied.', 'success'))
              .catch(() => setStatus('Clipboard unavailable.', 'error'));
          };

          box.append(copy);
          setStatus('Backend confirmed the short link.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- QR CODE GENERATOR ---------- */

    if (id === 'qr-generator') {
      const generate = () => {
        try {
          let value;

          if ($('#qrType').value === 'wifi') {
            const ssid = $('#wifiName').value;
            const password = $('#wifiPassword').value;
            const security = $('#wifiSecurity').value;

            if (!ssid) throw Error('Enter the Wi-Fi network name.');

            const escapeWifi = text =>
              String(text).replace(/[\\;,:"]/g, '\\$&');

            value =
              `WIFI:T:${security};S:${escapeWifi(ssid)};` +
              `P:${security === 'nopass' ? '' : escapeWifi(password)};;`;
          } else {
            value = $('#qrText').value.trim();
          }

          if (!value) throw Error('Enter text or URL.');
          if (!window.QRCode) throw Error('QR library failed to load.');

          const box = $('#qrPreview');
          box.replaceChildren();

          currentQR = document.createElement('div');
          box.append(currentQR);

          new QRCode(currentQR, {
            text: value,
            width: 240,
            height: 240,
            colorDark: $('#qrColor').value,
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
          });

          setTimeout(() => {
            const canvas = $('canvas', currentQR);
            const image = $('img', currentQR);
            const data = canvas?.toDataURL('image/png') || image?.src;

            if (!data) {
              setStatus('QR generated, but PNG export is unavailable.', 'error');
              return;
            }

            const link = document.createElement('a');
            link.className = 'download';
            link.href = data;
            link.download = 'utility-lab-qr.png';
            link.textContent = 'Download PNG';

            box.append(link);
            setStatus('QR code generated.', 'success');
          }, 200);
        } catch (error) {
          statusError(error);
        }
      };

      $('#makeQR').onclick = generate;

      $('#qrType').onchange = () => {
        const wifi = $('#qrType').value === 'wifi';

        $('#wifiName').closest('.field').hidden = !wifi;
        $('#wifiPassword').closest('.field').hidden = !wifi;
        $('#wifiSecurity').closest('.field').hidden = !wifi;
        $('#qrText').closest('.field').hidden = wifi;
      };

      $('#qrType').onchange();
    }

    /* ---------- IP LOOKUP ---------- */

    if (id === 'ip-lookup') {
      $('#lookupIp').onclick = async () => {
        try {
          const ip = $('#ipAddress').value.trim();

          if (!isIP(ip)) {
            throw Error('Enter a valid IPv4 or IPv6 address.');
          }

          setStatus('Looking up manually entered address…');

          const response = await fetch(
            `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
            { headers: { Accept: 'application/json' } }
          );

          if (!response.ok) {
            throw Error(`Lookup provider returned ${response.status}.`);
          }

          const data = await response.json();

          if (data.error) {
            throw Error(data.reason || 'IP lookup failed.');
          }

          const box = output('Approximate IP information');

          [
            ['IP', data.ip],
            ['Version', data.version],
            ['Country', data.country_name],
            ['Region', data.region],
            ['City', data.city],
            ['ISP', data.org],
            ['Timezone', data.timezone]
          ].forEach(([label, value]) => {
            if (!value) return;

            const item = document.createElement('p');
            item.textContent = `${label}: ${value}`;
            box.append(item);
          });

          const note = document.createElement('p');
          note.className = 'hint';
          note.textContent =
            'Geolocation is approximate and may be inaccurate.';

          box.append(note);
          setStatus('Lookup complete.', 'success');
        } catch (error) {
          statusError(error);
        }
      };
    }

    /* ---------- SUMMARISER ---------- */

    if (id === 'summarizer') {
      let pdfText = '';

      $('#summaryPdf').onchange = async () => {
        try {
          const file = $('#summaryPdf').files[0];
          pdfText = '';

          if (!file) return;

          if (!isPdf(file) || file.size > MAX_PDF_TEXT) {
            throw Error('Choose a PDF under 10 MB.');
          }

          if (!window.pdfjsLib) {
            throw Error('PDF text extraction library failed to load.');
          }

          setStatus('Extracting PDF text locally…');

          const doc = await pdfjsLib.getDocument({
            data: await pdfBytes(file)
          }).promise;

          const pages = [];

          for (let index = 1; index <= Math.min(doc.numPages, 80); index++) {
            const page = await doc.getPage(index);
            const content = await page.getTextContent();

            pages.push(content.items.map(item => item.str).join(' '));
          }

          pdfText = pages.join('\n');

          if (!pdfText.trim()) {
            throw Error('No selectable text found. Scanned PDF OCR is not included.');
          }

          setStatus('PDF text extracted locally.', 'success');
        } catch (error) {
          pdfText = '';
          statusError(error);
        }
      };

      const run = async useAI => {
        try {
          const text = (
            $('#summaryText').value + '\n' + pdfText
          ).trim();

          if (!text) throw Error('Paste text or choose a text-based PDF.');

          const endpoint = window.UTILITY_LAB_CONFIG?.summarizerEndpoint;

          if (useAI && !endpoint) {
            throw Error('AI backend is not configured.');
          }

          setStatus(useAI ? 'Requesting secure summary…' : 'Summarising locally…');

          let result;

          if (useAI) {
            const response = await fetch(new URL(endpoint, location.href), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                text,
                detail: $('#summaryLength').value
              })
            });

            if (!response.ok) {
              throw Error(`Summary service returned ${response.status}.`);
            }

            result = await response.json();

            if (typeof result.summary !== 'string') {
              throw Error('Summary service returned an invalid response.');
            }
          } else {
            result = localSummary(text, $('#summaryLength').value);
          }

          const box = output('Summary');

          const paragraph = document.createElement('p');
          paragraph.textContent = result.summary;
          box.append(paragraph);

          if (result.keyPoints?.length) {
            const heading = document.createElement('h3');
            heading.textContent = 'Key points';

            const list = document.createElement('ul');

            result.keyPoints.forEach(point => {
              const item = document.createElement('li');
              item.textContent = point;
              list.append(item);
            });

            box.append(heading, list);
          }

          setStatus(
            useAI ? 'Server summary complete.' : 'Local summary complete.',
            'success'
          );
        } catch (error) {
          statusError(error);
        }
      };

      $('#summarize').onclick = () => run(false);
      $('#summarizeAI').onclick = () => run(true);
    }

    /* ---------- UNIT CONVERTER ---------- */

    if (id === 'unit-converter') {
      const data = units();

      function refresh() {
        const values = data[$('#unitCategory').value];
        const from = $('#unitFrom');
        const to = $('#unitTo');

        from.replaceChildren(
          ...Object.keys(values).map(key => new Option(key, key))
        );

        to.replaceChildren(
          ...Object.keys(values).map(key => new Option(key, key))
        );

        if (Object.keys(values).length > 1) {
          to.selectedIndex = 1;
        }

        calculate();
      }

      function calculate() {
        const category = $('#unitCategory').value;
        const value = Number($('#unitValue').value);
        const from = $('#unitFrom').value;
        const to = $('#unitTo').value;

        if (!Number.isFinite(value)) {
          $('#unitResult').textContent = 'Enter a valid number.';
          return;
        }

        let result;

        if (category === 'Temperature') {
          const celsius = from === 'C'
            ? value
            : from === 'F'
              ? (value - 32) * 5 / 9
              : value - 273.15;

          result = to === 'C'
            ? celsius
            : to === 'F'
              ? celsius * 9 / 5 + 32
              : celsius + 273.15;
        } else {
          result = value * data[category][from] / data[category][to];
        }

        $('#unitResult').textContent =
          `${value} ${from} = ${Number(result.toPrecision(10))} ${to}`;
      }

      $('#unitCategory').onchange = refresh;
      $('#unitValue').oninput = calculate;
      $('#unitFrom').onchange = calculate;
      $('#unitTo').onchange = calculate;

      refresh();
    }

    /* ---------- WORD COUNTER ---------- */

    if (id === 'word-counter') {
      function update() {
        const text = $('#wordText').value;
        const trimmed = text.trim();

        const words = trimmed ? trimmed.match(/\S+/g) || [] : [];
        const sentences = trimmed
          ? trimmed.split(/[.!?]+(?:\s|$)/).filter(item => item.trim()).length
          : 0;

        const paragraphs = trimmed
          ? trimmed.split(/\n\s*\n/).filter(item => item.trim()).length
          : 0;

        const stats = [
          ['Words', words.length],
          ['Characters', text.length],
          ['Characters (no spaces)', text.replace(/\s/g, '').length],
          ['Sentences', sentences],
          ['Paragraphs', paragraphs],
          ['Reading time', `${Math.ceil(words.length / 200)} min`]
        ];

        $('#wordStats').replaceChildren();

        stats.forEach(([label, value]) => {
          const item = document.createElement('div');
          item.className = 'stat';

          const strong = document.createElement('strong');
          strong.textContent = value;

          item.append(strong, document.createTextNode(label));
          $('#wordStats').append(item);
        });
      }

      $('#wordText').oninput = update;
      update();

      $('#copyText').onclick = () => {
        navigator.clipboard.writeText($('#wordText').value)
          .then(() => setStatus('Text copied.', 'success'))
          .catch(() => setStatus('Clipboard unavailable.', 'error'));
      };

      $('#clearText').onclick = () => {
        $('#wordText').value = '';
        update();
        setStatus('Cleared.', 'success');
      };
    }

    /* ---------- POMODORO ---------- */

    if (id === 'pomodoro') {
      setupTimer();
    }

    /* ---------- FLASHCARDS ---------- */

    if (id === 'flashcards') {
      setupFlashcards();
    }

    /* ---------- TO-DO LIST ---------- */

    if (id === 'todo') {
      setupTodo();
    }
  }

  /* =========================================
     UNIT DATA
  ========================================= */

  function units() {
    return {
      Length: {
        m: 1, km: 1000, cm: 0.01, mm: 0.001,
        mi: 1609.344, ft: 0.3048, in: 0.0254
      },

      Mass: {
        kg: 1, g: 0.001, mg: 0.000001,
        lb: 0.45359237, oz: 0.028349523125
      },

      Temperature: {
        C: 1, F: 1, K: 1
      },

      Speed: {
        'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704
      },

      Area: {
        'm²': 1, 'km²': 1000000, 'cm²': 0.0001,
        ha: 10000, acre: 4046.8564224, 'ft²': 0.09290304
      },

      Volume: {
        L: 1, mL: 0.001, 'm³': 1000,
        gal: 3.785411784, 'ft³': 28.316846592
      },

      Time: {
        s: 1, min: 60, h: 3600, day: 86400
      },

      'Data storage': {
        B: 1, KB: 1000, MB: 1000000, GB: 1000000000,
        KiB: 1024, MiB: 1048576, GiB: 1073741824
      }
    };
  }

  /* =========================================
     LOCAL SUMMARY
  ========================================= */

  function localSummary(text, detail) {
    const sentences =
      text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [text];

    const words = text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
    const frequency = {};

    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    const scored = sentences.map((sentence, index) => {
      const sentenceWords =
        sentence.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];

      const score = sentenceWords.reduce(
        (total, word) => total + (frequency[word] || 0),
        0
      ) / Math.max(8, sentence.length);

      return {
        sentence: sentence.trim(),
        index,
        score
      };
    }).filter(item => item.sentence);

    const count = detail === 'detailed'
      ? Math.min(7, Math.max(3, Math.ceil(sentences.length * 0.35)))
      : Math.min(3, Math.max(1, Math.ceil(sentences.length * 0.15)));

    const selected = [...scored]
      .sort((a, b) => b.score - a.score)
      .slice(0, count)
      .sort((a, b) => a.index - b.index);

    return {
      summary: selected.map(item => item.sentence).join(' '),
      keyPoints: selected.map(item => item.sentence)
    };
  }

  /* =========================================
     IP VALIDATION
  ========================================= */

  function isIP(value) {
    const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) &&
      value.split('.').every(part => {
        const number = Number(part);
        return number >= 0 && number <= 255;
      });

    if (ipv4) return true;

    if (!value.includes(':')) return false;

    // Browser URL parser validates IPv6 address syntax.
    try {
      new URL(`http://[${value}]/`);
      return true;
    } catch {
      return false;
    }
  }

  /* =========================================
     POMODORO TIMER
  ========================================= */

  function setupTimer() {
    timerMode = 'focus';
    timerSessions = 0;
    timerRemaining = 1500;
    timerEnd = 0;

    clearInterval(timerInterval);
    timerInterval = null;

    const duration = () => {
      const id = timerMode === 'focus'
        ? 'focusMinutes'
        : timerMode === 'short'
          ? 'shortMinutes'
          : 'longMinutes';

      const value = Number($('#' + id).value);
      return Math.max(1, Math.min(180, value || 1)) * 60;
    };

    const format = seconds =>
      `${String(Math.floor(seconds / 60)).padStart(2, '0')}:` +
      `${String(seconds % 60).padStart(2, '0')}`;

    function display() {
      if (timerEnd) {
        timerRemaining = Math.max(
          0,
          Math.ceil((timerEnd - Date.now()) / 1000)
        );
      }

      $('#timerDisplay').textContent = format(timerRemaining);

      $('#timerMode').textContent =
        `${timerMode === 'focus' ? 'Focus' : timerMode === 'short' ? 'Short break' : 'Long break'} · ${timerSessions} sessions completed`;
    }

    function stop() {
      clearInterval(timerInterval);
      timerInterval = null;
      timerEnd = 0;
    }

    function finish() {
      stop();
      timerRemaining = 0;
      display();

      if ($('#soundEnabled').checked) {
        try {
          const audio = new AudioContext();
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();

          oscillator.connect(gain);
          gain.connect(audio.destination);

          oscillator.frequency.value = 880;
          gain.gain.value = 0.12;

          oscillator.start();
          oscillator.stop(audio.currentTime + 0.35);

          oscillator.onended = () => audio.close();
        } catch {
          // Audio is optional.
        }
      }

      if (timerMode === 'focus') {
        timerSessions++;

        const interval = Math.max(2, Number($('#longEvery').value) || 4);
        timerMode = timerSessions % interval === 0 ? 'long' : 'short';
      } else {
        timerMode = 'focus';
      }

      timerRemaining = duration();
      display();

      setStatus('Session complete. Take a moment before continuing.', 'success');
    }

    $('#timerStart').onclick = () => {
      if (timerInterval) return;

      if (timerRemaining <= 0) {
        timerRemaining = duration();
      }

      timerEnd = Date.now() + timerRemaining * 1000;

      timerInterval = setInterval(() => {
        display();

        if (Date.now() >= timerEnd) {
          finish();
        }
      }, 250);

      setStatus('Timer running.', 'success');
    };

    $('#timerPause').onclick = () => {
      if (!timerInterval) return;

      timerRemaining = Math.max(
        0,
        Math.ceil((timerEnd - Date.now()) / 1000)
      );

      stop();
      display();

      setStatus('Timer paused.');
    };

    $('#timerReset').onclick = () => {
      stop();
      timerRemaining = duration();
      display();
      setStatus('Timer reset.');
    };

    $('#timerModeBtn').onclick = () => {
      stop();

      timerMode = timerMode === 'focus' ? 'short' : 'focus';
      timerRemaining = duration();

      display();
      setStatus('Timer mode changed.');
    };

    ['focusMinutes', 'shortMinutes', 'longMinutes'].forEach(id => {
      $('#' + id).onchange = () => {
        if (!timerInterval) {
          timerRemaining = duration();
          display();
        }
      };
    });

    if (timerVisibilityHandler) {
      document.removeEventListener('visibilitychange', timerVisibilityHandler);
    }

    timerVisibilityHandler = display;
    document.addEventListener('visibilitychange', timerVisibilityHandler);

    display();
  }

  /* =========================================
     FLASHCARDS
  ========================================= */

  function setupFlashcards() {
    let cards = read('utilityLabFlashcards', []);

    if (!Array.isArray(cards)) cards = [];

    function draw() {
      const card = cards[flashIndex];

      $('#flashCard').textContent = card
        ? flashFlipped ? card.answer : card.question
        : 'Add a question and answer to start.';

      $('#flashCount').textContent = card
        ? `Card ${flashIndex + 1} of ${cards.length}`
        : 'No cards yet.';

      $('#flashMark').textContent = card?.mark
        ? `Status: ${card.mark === 'known' ? 'Known' : 'Needs revision'}`
        : '';

      $('#flashCard').setAttribute(
        'aria-label',
        card
          ? flashFlipped ? 'Answer. Activate to see question.' : 'Question. Activate to see answer.'
          : 'No flashcards available.'
      );

      save('utilityLabFlashcards', cards);
    }

    $('#addCard').onclick = () => {
      const question = $('#cardQuestion').value.trim();
      const answer = $('#cardAnswer').value.trim();

      if (!question || !answer) {
        setStatus('Enter both a question and answer.', 'error');
        return;
      }

      cards.push({ question, answer, mark: '' });

      flashIndex = cards.length - 1;
      flashFlipped = false;

      $('#cardQuestion').value = '';
      $('#cardAnswer').value = '';

      draw();
      setStatus('Card saved on this device.', 'success');
    };

    $('#flashCard').onclick = () => {
      if (!cards.length) return;
      flashFlipped = !flashFlipped;
      draw();
    };

    $('#flashCard').onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        $('#flashCard').click();
      }
    };

    $('#flashFlip').onclick = () => $('#flashCard').click();

    $('#flashPrev').onclick = () => {
      if (!cards.length) return;

      flashIndex = (flashIndex + cards.length - 1) % cards.length;
      flashFlipped = false;
      draw();
    };

    $('#flashNext').onclick = () => {
      if (!cards.length) return;

      flashIndex = (flashIndex + 1) % cards.length;
      flashFlipped = false;
      draw();
    };

    function mark(value) {
      if (!cards[flashIndex]) return;

      cards[flashIndex].mark = value;
      draw();
    }

    $('#markKnown').onclick = () => mark('known');
    $('#markReview').onclick = () => mark('review');

    $('#deleteCard').onclick = () => {
      if (!cards[flashIndex]) return;

      cards.splice(flashIndex, 1);
      flashIndex = Math.min(flashIndex, cards.length - 1);
      flashFlipped = false;

      draw();
    };

    draw();
  }

  /* =========================================
     TO-DO LIST
  ========================================= */

  function setupTodo() {
    let tasks = read('utilityLabTodos', []);

    if (!Array.isArray(tasks)) tasks = [];

    function draw() {
      const filter = $('#todoFilter').value;

      const visible = tasks.filter(task =>
        filter === 'all' ||
        (filter === 'active' && !task.done) ||
        (filter === 'completed' && task.done)
      );

      const completed = tasks.filter(task => task.done).length;
      const activeTasks = tasks.length - completed;

      $('#todoCount').textContent =
        `${completed} completed · ${activeTasks} active`;

      const list = $('#todoList');
      list.replaceChildren();

      visible.forEach(task => {
        const row = document.createElement('div');
        row.className = 'list-row';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!task.done;
        checkbox.setAttribute('aria-label', 'Mark task complete');

        checkbox.onchange = () => {
          task.done = checkbox.checked;
          save('utilityLabTodos', tasks);
          draw();
        };

        const text = document.createElement('span');

        text.textContent =
          `${task.text}` +
          `${task.priority === 'high' ? ' · HIGH' : ''}` +
          `${task.priority === 'low' ? ' · LOW' : ''}` +
          `${task.due ? ' · due ' + task.due : ''}`;

        if (task.done) {
          text.style.textDecoration = 'line-through';
        }

        const edit = document.createElement('button');
        edit.className = 'button';
        edit.type = 'button';
        edit.textContent = 'Edit';

        edit.onclick = () => {
          const next = prompt('Edit task', task.text);

          if (next === null || !next.trim()) return;

          task.text = next.trim().slice(0, 250);
          save('utilityLabTodos', tasks);
          draw();
        };

        const remove = document.createElement('button');
        remove.className = 'button danger';
        remove.type = 'button';
        remove.textContent = 'Delete';

        remove.onclick = () => {
          tasks = tasks.filter(item => item.id !== task.id);
          save('utilityLabTodos', tasks);
          draw();
        };

        row.append(checkbox, text, edit, remove);
        list.append(row);
      });
    }

    $('#addTodo').onclick = () => {
      const text = $('#todoText').value.trim();

      if (!text) {
        setStatus('Enter a task.', 'error');
        return;
      }

      tasks.push({
        id: `${Date.now()}-${Math.random()}`,
        text: text.slice(0, 250),
        priority: $('#todoPriority').value,
        due: $('#todoDue').value,
        done: false
      });

      $('#todoText').value = '';
      $('#todoDue').value = '';

      save('utilityLabTodos', tasks);
      draw();

      setStatus('Task added.', 'success');
    };

    $('#todoFilter').onchange = draw;

    $('#clearCompleted').onclick = () => {
      tasks = tasks.filter(task => !task.done);
      save('utilityLabTodos', tasks);
      draw();

      setStatus('Completed tasks cleared.');
    };

    draw();
  }

  /* =========================================
     GLOBAL CONTROLS
  ========================================= */

  $$('.filter').forEach(button => {
    button.addEventListener('click', () => {
      $$('.filter').forEach(item => {
        const selected = item === button;

        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });

      drawCards();

      requestAnimationFrame(() => {
        if ($grid) {
          $grid.scrollTo({
            left: 0,
            behavior: reducedMotion() ? 'auto' : 'smooth'
          });
        }
      });
    });
  });

  if ($('#toolSearch')) {
    $('#toolSearch').addEventListener('input', drawCards);
  }

  if ($('#backToTools')) {
    $('#backToTools').addEventListener('click', closeTool);
  }

  if ($('#favoriteToggle')) {
    $('#favoriteToggle').addEventListener('click', () => {
      if (active) toggleFavorite(active.id);
    });
  }

  if ($('#clearRecent')) {
    $('#clearRecent').addEventListener('click', () => {
      save('utilityLabRecent', []);
      drawRecent();
    });
  }

  if ($('#menuToggle')) {
    $('#menuToggle').addEventListener('click', () => {
      const open = $('#navLinks').classList.toggle('open');

      $('#menuToggle').setAttribute('aria-expanded', String(open));
      $('#menuToggle').setAttribute(
        'aria-label',
        open ? 'Close navigation' : 'Open navigation'
      );
    });
  }

  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName?.toLowerCase();
    const typing = ['input', 'textarea', 'select'].includes(tag);

    if (event.key === '/' && !typing && $('#toolSearch')) {
      event.preventDefault();
      $('#toolSearch').focus();
    }

    if (event.key === 'Escape' && $view && !$view.hidden) {
      closeTool();
    }
  });

  /* =========================================
     INITIALIZE
  ========================================= */

  function initialize() {
    if (!$grid || !$view || !$content) {
      console.error('Utility Lab: Required HTML elements are missing.');
      return;
    }

    if ($('#year')) {
      $('#year').textContent = new Date().getFullYear();
    }

    setupToolCarousel();
    drawCards();
    drawRecent();

    console.info('Sitanshu Utility Lab initialized successfully.');
  }

  initialize();

})();
