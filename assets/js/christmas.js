/* ============================================================
   Tutory English — Christmas Season Theme 2026
   Inject: bar + snowflakes on every page
   ============================================================ */
(function () {
  'use strict';

  /* ── 1. STYLES ── */
  var css = `
    /* Christmas announcement bar */
    .xmas-global-bar {
      background: linear-gradient(90deg, #991b1b 0%, #dc2626 40%, #16a34a 70%, #15803d 100%);
      color: #fff;
      text-align: center;
      padding: 10px 48px 10px 16px;
      font-size: 14px;
      font-weight: 600;
      position: relative;
      z-index: 9000;
      letter-spacing: 0.01em;
      line-height: 1.4;
    }
    .xmas-global-bar a {
      color: #fde68a;
      text-decoration: underline;
      margin-left: 8px;
    }
    .xmas-global-bar a:hover { color: #fef3c7; }
    .xmas-global-bar-close {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: rgba(255,255,255,0.8);
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
      padding: 2px 6px;
    }
    .xmas-global-bar-close:hover { color: #fff; }

    /* Snowflakes */
    .xmas-snow-container {
      position: fixed;
      top: 0; left: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      z-index: 8999;
      overflow: hidden;
    }
    .xmas-flake {
      position: absolute;
      top: -20px;
      color: rgba(200,230,255,0.75);
      font-size: 14px;
      user-select: none;
      animation: xmasSnowFall linear infinite;
    }
    @keyframes xmasSnowFall {
      0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
      85%  { opacity: 0.9; }
      100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
    }

    /* Festive holly decoration on h1/h2 headings (subtle) */
    .section-head .eyebrow {
      position: relative;
    }
  `;

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ── 2. ANNOUNCEMENT BAR ── */
  var barKey = 'xmasBarClosed2026';
  if (!sessionStorage.getItem(barKey)) {
    var bar = document.createElement('div');
    bar.className = 'xmas-global-bar';
    bar.id = 'xmasGlobalBar';

    // Link to programs.html holiday tab
    var href = 'programs.html';
    // If we're already on programs.html, use hash navigation
    if (window.location.pathname.indexOf('programs') !== -1) {
      href = '#tab-holiday';
    }

    bar.innerHTML =
      '🎄 <strong>Holiday Season Promo 2026</strong> — Bonus jam belajar hingga 10 jam gratis! ' +
      '<a href="' + href + '" onclick="' + (window.location.pathname.indexOf('programs') !== -1 ? 'switchToHoliday && switchToHoliday();' : '') + '">Lihat Promo &rarr;</a>' +
      '<button class="xmas-global-bar-close" aria-label="Close" onclick="document.getElementById(\'xmasGlobalBar\').style.display=\'none\';sessionStorage.setItem(\'' + barKey + '\',\'1\')">×</button>';

    document.body.insertBefore(bar, document.body.firstChild);
  }

  /* ── 3. SNOW BOTTOM DECORATION ── */
  // Find the path prefix (pages in root vs subfolders)
  var imgPath = 'assets/img/christmas-snow-bottom.png';

  var snowBottom = document.createElement('div');
  snowBottom.style.cssText = [
    'width:100%',
    'pointer-events:none',
    'display:block',
    'line-height:0',
    'margin-top:-2px',
    'position:relative',
    'z-index:0'
  ].join(';');
  snowBottom.innerHTML = '<img src="' + imgPath + '" alt="" style="width:100%;display:block;height:auto;" />';

  // Insert before closing body — after all content
  document.body.appendChild(snowBottom);

  /* ── 4. SNOWFLAKES ── */
  var container = document.createElement('div');
  container.className = 'xmas-snow-container';
  document.body.appendChild(container);

  var flakeChars = ['❄', '❅', '❆', '✦', '·'];
  var flakeCount = 18;

  for (var i = 0; i < flakeCount; i++) {
    (function (idx) {
      var flake = document.createElement('span');
      flake.className = 'xmas-flake';
      flake.textContent = flakeChars[idx % flakeChars.length];
      flake.style.left = (Math.random() * 100) + '%';
      flake.style.fontSize = (10 + Math.random() * 14) + 'px';
      flake.style.opacity = (0.4 + Math.random() * 0.5).toFixed(2);
      var dur = (8 + Math.random() * 14).toFixed(1) + 's';
      var delay = (Math.random() * 12).toFixed(1) + 's';
      flake.style.animationDuration = dur;
      flake.style.animationDelay = '-' + delay; // start mid-fall
      container.appendChild(flake);
    })(i);
  }

})();
