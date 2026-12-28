/* Dynamic SVG Character Expression Frame — synchronized with dialogue */
window.CharacterFrame = (() => {
  const palettes = {
    rose:   { bg: '#f5e6e2', coat: '#b86f67', hair: '#3b2b25', skin: '#f3d2bc' },
    sage:   { bg: '#e6eee7', coat: '#5f7a62', hair: '#2f2924', skin: '#ecc4a8' },
    ochre:  { bg: '#f4ead8', coat: '#a67b3c', hair: '#4a3525', skin: '#e8bc9e' },
    slate:  { bg: '#e7ebf0', coat: '#56687a', hair: '#2c2825', skin: '#f2d3be' }
  };

  function eyes(mood) {
    if (mood === 'laughing' || mood === 'happy') {
      return '<path d="M74 92 Q82 84 90 92" stroke="#2f241d" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
           + '<path d="M110 92 Q118 84 126 92" stroke="#2f241d" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    }
    if (mood === 'shocked' || mood === 'excited') {
      return '<circle cx="82" cy="92" r="7" fill="#fff" stroke="#2f241d" stroke-width="2.5"/><circle cx="82" cy="92" r="3" fill="#2f241d"/>'
           + '<circle cx="118" cy="92" r="7" fill="#fff" stroke="#2f241d" stroke-width="2.5"/><circle cx="118" cy="92" r="3" fill="#2f241d"/>';
    }
    if (mood === 'frustrated') {
      return '<line x1="72" y1="81" x2="90" y2="87" stroke="#2f241d" stroke-width="3" stroke-linecap="round"/>'
           + '<line x1="128" y1="81" x2="110" y2="87" stroke="#2f241d" stroke-width="3" stroke-linecap="round"/>'
           + '<circle cx="82" cy="93" r="4" fill="#2f241d"/><circle cx="118" cy="93" r="4" fill="#2f241d"/>';
    }
    if (mood === 'confused') {
      return '<path d="M73 83 Q82 78 90 83" stroke="#2f241d" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
           + '<path d="M111 85 L127 81" stroke="#2f241d" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
           + '<circle cx="82" cy="93" r="4" fill="#2f241d"/><circle cx="118" cy="93" r="4" fill="#2f241d"/>';
    }
    // thoughtful
    return '<circle cx="82" cy="92" r="4" fill="#2f241d"/><circle cx="118" cy="92" r="4" fill="#2f241d"/>'
         + '<path d="M73 82 L90 82" stroke="#2f241d" stroke-width="2.5" stroke-linecap="round"/>'
         + '<path d="M110 82 L127 82" stroke="#2f241d" stroke-width="2.5" stroke-linecap="round"/>';
  }

  function mouth(mood) {
    if (mood === 'laughing') return '<path d="M84 112 Q100 132 116 112 Z" fill="#b85b52" stroke="#2f241d" stroke-width="2.5"/>';
    if (mood === 'happy' || mood === 'excited') return '<path d="M84 112 Q100 126 116 112" stroke="#2f241d" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (mood === 'shocked') return '<ellipse cx="100" cy="117" rx="8" ry="10" fill="#8f4a43" stroke="#2f241d" stroke-width="2.5"/>';
    if (mood === 'frustrated') return '<path d="M86 121 Q100 110 114 121" stroke="#2f241d" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (mood === 'confused') return '<path d="M88 117 Q96 113 104 117 T114 116" stroke="#2f241d" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    return '<line x1="90" y1="116" x2="110" y2="116" stroke="#2f241d" stroke-width="2.8" stroke-linecap="round"/>';
  }

  function renderPortrait(container, name, mood, paletteKey) {
    const p = palettes[paletteKey] || palettes.rose;
    const label = (mood || 'thoughtful').toUpperCase();
    container.innerHTML =
      '<div class="mood-tag">' + name + ' · ' + label + '</div>' +
      '<div class="portrait-wrap">' +
        '<svg viewBox="0 0 200 200" role="img" aria-label="' + name + ' looking ' + mood + '">' +
          '<circle cx="100" cy="100" r="92" fill="' + p.bg + '" stroke="#d6c8b6" stroke-width="3"/>' +
          '<path d="M46 184 Q100 142 154 184 Z" fill="' + p.coat + '"/>' +
          '<circle cx="100" cy="96" r="44" fill="' + p.skin + '" stroke="#d8b29a" stroke-width="2"/>' +
          '<path d="M56 90 Q58 44 100 44 Q142 44 144 90 Q130 66 100 66 Q70 66 56 90 Z" fill="' + p.hair + '"/>' +
          eyes(mood) +
          mouth(mood) +
          '<circle cx="72" cy="108" r="6" fill="rgba(184,111,103,0.22)"/>' +
          '<circle cx="128" cy="108" r="6" fill="rgba(184,111,103,0.22)"/>' +
        '</svg>' +
      '</div>';
  }

  return { renderPortrait };
})();
