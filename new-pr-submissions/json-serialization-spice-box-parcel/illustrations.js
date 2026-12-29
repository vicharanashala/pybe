// Custom inline SVG illustrations in PyBe's warm cream/terracotta/amber/ink palette.
// Zero external URLs, zero AI images, works completely offline over file://.

(function () {
  function kitchenShelfSvg() {
    return `<svg viewBox="0 0 560 355" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sunlit Bhubaneswar kitchen shelf with turmeric, panch_phoron, roasted_cumin jars and nested dalma_tray containing mustard_seeds, curry_leaves, and red_chili">
      <defs>
        <linearGradient id="sunWall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fffaf1"/>
          <stop offset="100%" stop-color="#f6e6d3"/>
        </linearGradient>
        <linearGradient id="sunBeam" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#ffe5b8" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#ffe5b8" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <!-- Wall backdrop -->
      <rect width="560" height="355" fill="url(#sunWall)"/>

      <!-- Arched Bhubaneswar morning window -->
      <path d="M40 164 V64 a58 58 0 0 1 116 0 V164 Z" fill="#fef0d8" stroke="#d8b99a" stroke-width="3"/>
      <path d="M98 6 V164 M40 94 H156" stroke="#d8b99a" stroke-width="2.5"/>
      <circle cx="80" cy="56" r="18" fill="#f7b96b" opacity="0.72"/>
      <polygon points="156,28 330,198 110,198 40,164" fill="url(#sunBeam)"/>

      <!-- Small wall shelf plant -->
      <ellipse cx="496" cy="112" rx="18" ry="12" fill="#c97443"/>
      <path d="M484 108 c-16 -24 -4 -44 10 -34 c4 -22 22 -24 18 2 c18 -14 26 8 6 24" fill="#6f8f67" opacity="0.9"/>
      <rect x="466" y="122" width="60" height="8" rx="4" fill="#8b5a3c"/>

      <!-- Upper shelf badge -->
      <g transform="translate(200, 30)">
        <rect width="320" height="34" rx="17" fill="#fffefb" stroke="#e4cfb9"/>
        <circle cx="20" cy="17" r="5" fill="#df622f"/>
        <text x="34" y="21" font-family="Georgia, serif" font-size="13" fill="#5b3e2b">Jejema’s Kitchen · Bhubaneswar</text>
      </g>

      <!-- Jar 1: turmeric -->
      <g transform="translate(76, 108)">
        <rect x="18" y="-12" width="62" height="16" rx="5" fill="#a8532a"/>
        <rect x="14" y="2" width="70" height="8" rx="4" fill="#c66b3a"/>
        <rect x="6" y="8" width="86" height="104" rx="18" fill="#fffdf8" stroke="#c89f7c" stroke-width="2.5"/>
        <rect x="14" y="34" width="70" height="68" rx="12" fill="#e9ad32"/>
        <rect x="18" y="42" width="62" height="28" rx="6" fill="#fffaf0" stroke="#e0c29e"/>
        <text x="49" y="60" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" font-weight="700" fill="#30251e">turmeric</text>
        <text x="49" y="88" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="10" fill="#6e4407">2 spoons</text>
      </g>

      <!-- Jar 2: panch_phoron -->
      <g transform="translate(226, 98)">
        <rect x="20" y="-12" width="68" height="16" rx="5" fill="#7a4c32"/>
        <rect x="15" y="2" width="78" height="8" rx="4" fill="#9c6644"/>
        <rect x="6" y="8" width="96" height="114" rx="19" fill="#fffdf8" stroke="#c89f7c" stroke-width="2.5"/>
        <rect x="14" y="36" width="80" height="76" rx="12" fill="#a86d42"/>
        <circle cx="30" cy="96" r="2.2" fill="#3d281b"/>
        <circle cx="48" cy="101" r="2" fill="#f0c97a"/>
        <circle cx="67" cy="94" r="2.4" fill="#3d281b"/>
        <circle cx="80" cy="102" r="2" fill="#f0c97a"/>
        <rect x="17" y="44" width="74" height="29" rx="6" fill="#fffaf0" stroke="#e0c29e"/>
        <text x="54" y="62" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#30251e">panch_phoron</text>
        <text x="54" y="88" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="10" fill="#fff5e6">1 spoon</text>
      </g>

      <!-- Jar 3: roasted_cumin -->
      <g transform="translate(384, 108)">
        <rect x="18" y="-12" width="66" height="16" rx="5" fill="#df622f"/>
        <rect x="14" y="2" width="74" height="8" rx="4" fill="#b9471d"/>
        <rect x="6" y="8" width="90" height="104" rx="18" fill="#fffdf8" stroke="#c89f7c" stroke-width="2.5"/>
        <rect x="14" y="36" width="74" height="66" rx="12" fill="#8f5d38"/>
        <rect x="17" y="42" width="68" height="29" rx="6" fill="#fffaf0" stroke="#e0c29e"/>
        <text x="51" y="60" text-anchor="middle" font-family="Consolas, monospace" font-size="8.8" font-weight="700" fill="#30251e">roasted_cumin</text>
        <text x="51" y="88" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="10" fill="#fff5e6">1 spoon</text>
      </g>

      <!-- Main wooden shelf plank -->
      <rect x="34" y="218" width="492" height="17" rx="6" fill="#8c5838"/>
      <rect x="44" y="222" width="472" height="4" rx="2" fill="#a8704b" opacity="0.55"/>
      <path d="M90 235 L112 235 L98 258 Z M448 235 L470 235 L462 258 Z" fill="#6b4027"/>

      <!-- Nested dalma_tray on lower foreground counter -->
      <g transform="translate(64, 248)">
        <rect x="0" y="18" width="432" height="72" rx="18" fill="#d99a62" stroke="#8c522c" stroke-width="2.5"/>
        <rect x="12" y="28" width="408" height="52" rx="13" fill="#f7e4cd" stroke="#cb935f" stroke-width="1.5"/>
        <rect x="150" y="2" width="132" height="22" rx="11" fill="#30251e"/>
        <text x="216" y="17" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#fff6ec">dalma_tray (nested)</text>

        <!-- Tin 1: mustard_seeds -->
        <g transform="translate(26, 36)">
          <rect width="118" height="36" rx="9" fill="#fffefb" stroke="#c89e74"/>
          <circle cx="18" cy="18" r="8" fill="#3d2b1f"/>
          <circle cx="15" cy="15" r="2" fill="#b48d68"/>
          <text x="34" y="16" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#30251e">mustard_seeds</text>
          <text x="34" y="29" font-family="Segoe UI, sans-serif" font-size="9.5" fill="#80766e">1 spoon</text>
        </g>

        <!-- Tin 2: curry_leaves -->
        <g transform="translate(157, 36)">
          <rect width="118" height="36" rx="9" fill="#fffefb" stroke="#c89e74"/>
          <ellipse cx="18" cy="18" rx="9" ry="6" transform="rotate(-24 18 18)" fill="#5c8456"/>
          <text x="34" y="16" font-family="Consolas, monospace" font-size="9.8" font-weight="700" fill="#30251e">curry_leaves</text>
          <text x="34" y="29" font-family="Segoe UI, sans-serif" font-size="9.5" fill="#80766e">8 leaves</text>
        </g>

        <!-- Tin 3: red_chili -->
        <g transform="translate(288, 36)">
          <rect width="118" height="36" rx="9" fill="#fffefb" stroke="#c89e74"/>
          <path d="M11 23 Q18 8 28 16 Q21 26 11 23 Z" fill="#c7432a"/>
          <text x="34" y="16" font-family="Consolas, monospace" font-size="10.2" font-weight="700" fill="#30251e">red_chili</text>
          <text x="34" y="29" font-family="Segoe UI, sans-serif" font-size="9.5" fill="#80766e">2 pods</text>
        </g>
      </g>
    </svg>`;
  }

  function courierSvg(triedOpen) {
    const shakeLabel = triedOpen
      ? `<g transform="translate(116, 16)">
          <rect width="234" height="32" rx="16" fill="#fdebe6" stroke="#df8f78"/>
          <text x="117" y="20" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" font-weight="700" fill="#9c341d">“Open tray rejected — spill risk!”</text>
        </g>`
      : `<g transform="translate(132, 16)">
          <rect width="204" height="32" rx="16" fill="#fffefb" stroke="#e4cfb9"/>
          <text x="102" y="20" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="#6e4e38">Courier Desk · BBSR Parcel</text>
        </g>`;

    return `<svg viewBox="0 0 560 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courier shaking his head at an open wooden spice tray versus accepting a neat sealed parcel box stamped BBSR to HYD">
      <rect width="560" height="320" fill="#fbf3e8"/>
      <rect x="0" y="246" width="560" height="74" fill="#ead4bc"/>
      <line x1="0" y1="246" x2="560" y2="246" stroke="#d5b694" stroke-width="2"/>
      ${shakeLabel}

      <!-- Left: Open tray rejected -->
      <g transform="translate(24, 68)">
        <rect width="218" height="196" rx="14" fill="#fffaf3" stroke="${triedOpen ? "#df622f" : "#e6d2bc"}" stroke-width="${triedOpen ? "2.5" : "1.5"}"/>
        <text x="109" y="26" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#9c341d">✗ OPEN TRAY (LIVE)</text>
        <!-- Open jars tilting slightly -->
        <g transform="translate(28, 66) rotate(${triedOpen ? -9 : -2} 30 40)">
          <rect x="10" y="0" width="38" height="10" rx="3" fill="#a8532a"/>
          <rect x="2" y="8" width="54" height="58" rx="10" fill="#e9ad32" stroke="#9e6d1c" stroke-width="2"/>
        </g>
        <g transform="translate(88, 56) rotate(${triedOpen ? 8 : 1} 26 44)">
          <rect x="8" y="0" width="36" height="10" rx="3" fill="#7a4c32"/>
          <rect x="2" y="8" width="48" height="68" rx="10" fill="#a86d42" stroke="#6c4223" stroke-width="2"/>
        </g>
        <g transform="translate(148, 72) rotate(${triedOpen ? -6 : 2} 22 36)">
          <rect x="6" y="0" width="34" height="10" rx="3" fill="#df622f"/>
          <rect x="2" y="8" width="42" height="52" rx="9" fill="#8f5d38" stroke="#5e3a1f" stroke-width="2"/>
        </g>
        ${triedOpen ? `<circle cx="42" cy="144" r="3" fill="#d48d1f"/><circle cx="110" cy="148" r="2.6" fill="#3d281b"/><circle cx="174" cy="142" r="3" fill="#c7432a"/><circle cx="80" cy="150" r="2" fill="#d48d1f"/>` : ""}
        <rect x="18" y="138" width="182" height="14" rx="5" fill="#8c5838"/>
        <text x="109" y="176" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11.5" fill="#7a6250">Can’t stack or fit in flat text</text>
      </g>

      <!-- Friendly courier silhouette in the middle -->
      <g transform="translate(250, 88)">
        <circle cx="30" cy="36" r="21" fill="#d89e72" stroke="#5a3925" stroke-width="2"/>
        <path d="M10 30 a22 18 0 0 1 40 0 Z" fill="#df622f"/>
        <rect x="8" y="27" width="48" height="6" rx="3" fill="#b9471d"/>
        <circle cx="22" cy="38" r="2.2" fill="#30251e"/>
        <circle cx="38" cy="38" r="2.2" fill="#30251e"/>
        <path d="M23 47 Q30 43 37 47" fill="none" stroke="#30251e" stroke-width="2" stroke-linecap="round"/>
        <path d="M6 122 Q6 66 30 64 Q54 66 54 122 Z" fill="#3d5265"/>
        <rect x="16" y="76" width="28" height="10" rx="3" fill="#f5eade"/>
        <!-- Hand pointing right -->
        <path d="M52 84 L68 78" stroke="#d89e72" stroke-width="7" stroke-linecap="round"/>
        ${triedOpen ? `<path d="M3 20 Q-4 28 3 36 M57 20 Q64 28 57 36" fill="none" stroke="#df622f" stroke-width="2.5" stroke-linecap="round"/>` : ""}
      </g>

      <!-- Right: Sealed parcel accepted -->
      <g transform="translate(320, 68)">
        <rect width="216" height="196" rx="14" fill="#fffefb" stroke="#7aa381" stroke-width="2"/>
        <text x="108" y="26" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#3f6d48">✓ SEALED PARCEL (TEXT)</text>
        <!-- Box body -->
        <g transform="translate(30, 56)">
          <rect width="156" height="92" rx="8" fill="#dfb07c" stroke="#966137" stroke-width="2"/>
          <rect x="0" y="0" width="156" height="22" rx="6" fill="#e8c193" stroke="#966137" stroke-width="1.5"/>
          <!-- Tape strip -->
          <rect x="66" y="0" width="24" height="92" fill="#f7ead6" opacity="0.88" stroke="#cca980" stroke-width="1"/>
          <!-- Shipping stamp label -->
          <rect x="14" y="34" width="128" height="44" rx="5" fill="#fffefb" stroke="#b9471d" stroke-width="1.5" stroke-dasharray="4 3"/>
          <text x="78" y="54" text-anchor="middle" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="#b9471d">BBSR → HYD</text>
          <text x="78" y="70" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="10" fill="#6f5846">FLAT JSON LABEL</text>
        </g>
        <text x="108" y="176" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11.5" fill="#3f6d48">Ready for files &amp; networks</text>
      </g>
    </svg>`;
  }

  function sealedParcelSvg() {
    return `<svg viewBox="0 0 560 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sealed spice parcel box taped shut with a BBSR to HYD shipping stamp">
      <rect width="560" height="220" fill="#fff8ef"/>
      <ellipse cx="280" cy="186" rx="156" ry="14" fill="#ead4bc"/>
      <g transform="translate(132, 34)">
        <polygon points="0,34 44,0 252,0 296,34" fill="#ecc99d" stroke="#8f5a32" stroke-width="2"/>
        <rect x="0" y="34" width="296" height="114" rx="6" fill="#dba974" stroke="#8f5a32" stroke-width="2"/>
        <!-- Tape -->
        <polygon points="124,0 172,0 172,34 124,34" fill="#f8ecd9" stroke="#c8a378" stroke-width="1.5"/>
        <rect x="124" y="34" width="48" height="114" fill="#f8ecd9" stroke="#c8a378" stroke-width="1.5"/>
        <!-- Stamp -->
        <g transform="translate(26, 56) rotate(-4 60 32)">
          <rect width="124" height="64" rx="6" fill="#fffefb" stroke="#b9471d" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="62" y="26" text-anchor="middle" font-family="Consolas, monospace" font-size="14" font-weight="700" fill="#b9471d">BBSR → HYD</text>
          <text x="62" y="45" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="10.5" fill="#70543f">SEALED FLAT TEXT</text>
          <text x="62" y="57" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" fill="#a27756">dalma_tray inside</text>
        </g>
        <!-- Handle stamp -->
        <g transform="translate(192, 68)">
          <rect width="78" height="44" rx="5" fill="#fff8ef" stroke="#966137" stroke-width="1.5"/>
          <text x="39" y="19" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="700" fill="#30251e">3 JARS</text>
          <text x="39" y="34" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#df622f">+ 1 TRAY</text>
        </g>
      </g>
    </svg>`;
  }

  function routeCardSvg(animated) {
    return `<svg viewBox="0 0 560 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="East-coast India dashed shipping route from Bhubaneswar to Hyderabad, approximately 1,050 kilometers">
      <rect width="560" height="156" rx="12" fill="#f7ebdd"/>
      <!-- Soft stylized east-coast shoreline -->
      <path d="M405 0 Q438 42 396 86 Q372 118 398 156 L560 156 L560 0 Z" fill="#e6f0ef"/>
      <path d="M405 0 Q438 42 396 86 Q372 118 398 156" fill="none" stroke="#c3dad8" stroke-width="2"/>
      <text x="478" y="84" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-style="italic" fill="#709492">Bay of Bengal</text>

      <!-- Route arc -->
      <path d="M346 58 C278 56, 214 98, 126 100" fill="none" stroke="#e4c3a4" stroke-width="5" stroke-linecap="round"/>
      <path d="M346 58 C278 56, 214 98, 126 100" fill="none" stroke="#df622f" stroke-width="3" stroke-linecap="round" class="${animated ? "route-pulse" : ""}" stroke-dasharray="7 7"/>

      <!-- Distance badge -->
      <g transform="translate(178, 36)">
        <rect width="114" height="26" rx="13" fill="#fffefb" stroke="#e2c3a4"/>
        <text x="57" y="17" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#8f542d">~1,050 km</text>
      </g>

      <!-- Bhubaneswar node -->
      <g transform="translate(346, 58)">
        <circle r="9" fill="#df622f"/>
        <circle r="4" fill="#fff"/>
        <text x="0" y="-26" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#30251e">Bhubaneswar</text>
        <text x="0" y="-12" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#8f6346">BBSR · Origin</text>
      </g>

      <!-- Hyderabad node -->
      <g transform="translate(126, 100)">
        <circle r="9" fill="#3f6d48"/>
        <circle r="4" fill="#fff"/>
        <text x="0" y="26" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#30251e">Hyderabad</text>
        <text x="0" y="40" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#3f6d48">HYD · Hostel Desk</text>
      </g>
    </svg>`;
  }

  function hostelDeskSvg() {
    return `<svg viewBox="0 0 560 345" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cozy Hyderabad hostel desk with study lamp, notebook, steel tumbler, and the exact unpacked spice shelf restored">
      <rect width="560" height="345" fill="#faf2e7"/>
      <!-- Hostel evening window -->
      <rect x="34" y="30" width="136" height="114" rx="10" fill="#2d3c4c" stroke="#c8ab8e" stroke-width="3"/>
      <line x1="102" y1="30" x2="102" y2="144" stroke="#c8ab8e" stroke-width="2.5"/>
      <line x1="34" y1="88" x2="170" y2="88" stroke="#c8ab8e" stroke-width="2.5"/>
      <circle cx="68" cy="58" r="10" fill="#f7e3b2"/>
      <circle cx="136" cy="52" r="1.8" fill="#fff"/>
      <circle cx="122" cy="70" r="1.4" fill="#fff"/>
      <circle cx="152" cy="112" r="1.5" fill="#f7e3b2"/>

      <!-- Desk lamp glow -->
      <polygon points="484,82 544,244 378,244" fill="#ffdf9e" opacity="0.3"/>
      <path d="M472 246 L496 154 L468 92" fill="none" stroke="#5b4333" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M446 92 Q472 56 498 92 Z" fill="#df622f" stroke="#a6431e" stroke-width="2"/>
      <rect x="448" y="238" width="48" height="10" rx="5" fill="#5b4333"/>

      <!-- Hostel desk surface -->
      <rect x="18" y="246" width="524" height="22" rx="6" fill="#8f5d3c"/>
      <rect x="34" y="268" width="14" height="72" fill="#6b4228"/>
      <rect x="512" y="268" width="14" height="72" fill="#6b4228"/>

      <!-- Unpacked badge -->
      <g transform="translate(198, 28)">
        <rect width="236" height="32" rx="16" fill="#edf5ed" stroke="#a8c7ad"/>
        <text x="118" y="20" text-anchor="middle" font-family="Georgia, serif" font-size="12.5" fill="#2f5436">✓ Unpacked · Hyderabad Hostel</text>
      </g>

      <!-- Rebuilt mini spice jars right on desk -->
      <g transform="translate(132, 162)">
        <!-- turmeric -->
        <rect x="10" y="-8" width="44" height="10" rx="3" fill="#a8532a"/>
        <rect x="4" y="2" width="56" height="82" rx="11" fill="#e9ad32" stroke="#9d6d1b" stroke-width="2"/>
        <rect x="8" y="24" width="48" height="22" rx="4" fill="#fffaf0"/>
        <text x="32" y="38" text-anchor="middle" font-family="Consolas, monospace" font-size="8" font-weight="700" fill="#30251e">turmeric</text>
        <!-- panch_phoron -->
        <rect x="82" y="-12" width="50" height="10" rx="3" fill="#7a4c32"/>
        <rect x="74" y="-2" width="66" height="86" rx="12" fill="#a86d42" stroke="#6d4323" stroke-width="2"/>
        <rect x="78" y="24" width="58" height="22" rx="4" fill="#fffaf0"/>
        <text x="107" y="38" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" font-weight="700" fill="#30251e">panch_phoron</text>
        <!-- roasted_cumin -->
        <rect x="162" y="-8" width="48" height="10" rx="3" fill="#df622f"/>
        <rect x="154" y="2" width="64" height="82" rx="11" fill="#8f5d38" stroke="#5c3920" stroke-width="2"/>
        <rect x="158" y="24" width="56" height="22" rx="4" fill="#fffaf0"/>
        <text x="186" y="38" text-anchor="middle" font-family="Consolas, monospace" font-size="6.8" font-weight="700" fill="#30251e">roasted_cumin</text>
      </g>

      <!-- Nested dalma_tray restored front-left -->
      <g transform="translate(88, 274)">
        <rect width="382" height="50" rx="12" fill="#d99a62" stroke="#8c522c" stroke-width="2"/>
        <rect x="12" y="12" width="112" height="26" rx="6" fill="#fffefb" stroke="#c89e74"/>
        <text x="68" y="29" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#30251e">mustard_seeds</text>
        <rect x="135" y="12" width="112" height="26" rx="6" fill="#fffefb" stroke="#c89e74"/>
        <text x="191" y="29" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#30251e">curry_leaves</text>
        <rect x="258" y="12" width="112" height="26" rx="6" fill="#fffefb" stroke="#c89e74"/>
        <text x="314" y="29" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="#30251e">red_chili</text>
      </g>

      <!-- Notebook & steel tumbler -->
      <g transform="translate(366, 200)">
        <rect x="0" y="26" width="66" height="20" rx="3" fill="#fffefb" stroke="#c9b49d"/>
        <line x1="6" y1="33" x2="58" y2="33" stroke="#e4d4c2" stroke-width="2"/>
        <line x1="6" y1="39" x2="44" y2="39" stroke="#e4d4c2" stroke-width="2"/>
      </g>
      <g transform="translate(52, 198)">
        <polygon points="4,0 38,0 34,48 8,48" fill="#d3d9df" stroke="#808b96" stroke-width="2"/>
        <ellipse cx="21" cy="0" rx="17" ry="4" fill="#edf1f5" stroke="#808b96" stroke-width="1.5"/>
      </g>
    </svg>`;
  }

  window.SPICE_ILLUSTRATIONS = {
    kitchenShelfSvg,
    courierSvg,
    sealedParcelSvg,
    routeCardSvg,
    hostelDeskSvg,
  };
})();
