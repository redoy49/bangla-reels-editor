'use strict';
/* Unified Icon Helper: Feather Icons (default) + Lucide Icons fallback.
   Usage: renderIcon('trending-up', { lib: 'feather', size: 36, color: '#fff', strokeWidth: 2 }) */
window.renderIcon = function (name, opts) {
  opts = opts || {};
  var lib = opts.lib || 'feather';
  var size = opts.size || 32;
  var color = opts.color || 'currentColor';
  var sw = opts.strokeWidth || 2;
  var key = String(name || 'circle').trim().toLowerCase();

  // 1. Feather Icons (default)
  if (lib === 'feather' && window.feather && window.feather.icons && window.feather.icons[key]) {
    return window.feather.icons[key].toSvg({
      width: size, height: size, stroke: color, 'stroke-width': sw,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
  }

  // 2. Lucide Icons (expanded fallback or explicit lib: 'lucide')
  if (window.lucide && window.lucide.icons) {
    var pascal = key.split('-').map(function (p) { return p ? p[0].toUpperCase() + p.slice(1) : ''; }).join('');
    var node = window.lucide.icons[pascal] || window.lucide.icons[key];
    if (node) {
      var tmp = document.createElement('i');
      tmp.setAttribute('data-lucide', key);
      var host = document.createElement('div');
      host.appendChild(tmp);
      try {
        window.lucide.createIcons({
          root: host,
          attrs: { width: size, height: size, stroke: color, 'stroke-width': sw }
        });
        var svg = host.querySelector('svg');
        if (svg) return svg.outerHTML;
      } catch (e) {}
    }
  }

  // 3. Final fallback to Feather 'circle'
  if (window.feather && window.feather.icons && window.feather.icons.circle) {
    return window.feather.icons.circle.toSvg({ width: size, height: size, stroke: color, 'stroke-width': sw });
  }
  return '';
};
