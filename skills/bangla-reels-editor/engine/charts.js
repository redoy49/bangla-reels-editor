'use strict';
/* Unified Chart Helper for browser-rendered 9:16 reels (vanilla JS — no React required).
   Supported libs: 'chartjs' (default), 'echarts', 'lightweight', 'd3', 'g2', 'frappe'. */
window.CHART_LIBS = ['chartjs', 'echarts', 'highcharts', 'lightweight', 'd3', 'g2', 'frappe'];

window.renderChart = function (el, cfg) {
  cfg = cfg || {};
  var lib = (cfg.lib || 'chartjs').toLowerCase();
  var values = Array.isArray(cfg.values) ? cfg.values : [];
  if (!values.length) return null;
  var labels = Array.isArray(cfg.labels) && cfg.labels.length === values.length ? cfg.labels : values.map(function (_, i) { return String(i + 1); });
  var color = cfg.color || '#38bdf8';
  var type = cfg.type || 'line';
  var title = cfg.title || '';
  el.innerHTML = '';

  if (lib === 'chartjs' && window.Chart) {
    var cv = document.createElement('canvas');
    cv.width = cfg.width || 860;
    cv.height = cfg.height || 520;
    el.appendChild(cv);
    return new window.Chart(cv.getContext('2d'), {
      type: type === 'area' ? 'line' : type,
      data: {
        labels: labels,
        datasets: [{
          label: title, data: values, borderColor: color,
          backgroundColor: type === 'bar' ? color : color + '33',
          fill: type === 'area', tension: 0.35, borderWidth: 4, pointRadius: 6
        }]
      },
      options: {
        responsive: false, animation: false,
        plugins: { legend: { display: !!title, labels: { color: '#fff', font: { size: 24 } } } },
        scales: {
          x: { ticks: { color: '#cbd5e1', font: { size: 22 } }, grid: { color: 'rgba(255,255,255,0.08)' } },
          y: { ticks: { color: '#cbd5e1', font: { size: 22 } }, grid: { color: 'rgba(255,255,255,0.08)' } }
        }
      }
    });
  }

  if (lib === 'highcharts' && window.Highcharts) {
    el.style.width = (cfg.width || 860) + 'px';
    el.style.height = (cfg.height || 520) + 'px';
    return window.Highcharts.chart(el, {
      chart: { type: type === 'area' ? 'areaspline' : (type === 'bar' ? 'column' : 'spline'), backgroundColor: 'transparent', animation: false },
      title: { text: title, style: { color: '#fff', fontSize: '26px' } },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: { categories: labels, labels: { style: { color: '#cbd5e1', fontSize: '20px' } } },
      yAxis: { title: { text: null }, gridLineColor: 'rgba(255,255,255,0.08)', labels: { style: { color: '#cbd5e1', fontSize: '20px' } } },
      series: [{ name: title || 'Value', data: values, color: color, animation: false }]
    });
  }

  if (lib === 'echarts' && window.echarts) {
    el.style.width = (cfg.width || 860) + 'px';
    el.style.height = (cfg.height || 520) + 'px';
    var ec = window.echarts.init(el, null, { renderer: 'canvas' });
    ec.setOption({
      animation: false, backgroundColor: 'transparent',
      title: title ? { text: title, textStyle: { color: '#fff', fontSize: 28 } } : undefined,
      xAxis: { type: 'category', data: labels, axisLabel: { color: '#cbd5e1', fontSize: 20 } },
      yAxis: { type: 'value', axisLabel: { color: '#cbd5e1', fontSize: 20 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
      series: [{ type: type === 'area' ? 'line' : type, data: values, smooth: true, areaStyle: type === 'area' ? { opacity: 0.25 } : undefined, itemStyle: { color: color }, lineStyle: { width: 4, color: color } }]
    });
    return ec;
  }

  if (lib === 'lightweight' && window.LightweightCharts) {
    var lc = window.LightweightCharts.createChart(el, {
      width: cfg.width || 860, height: cfg.height || 520,
      layout: { background: { color: 'transparent' }, textColor: '#cbd5e1', fontSize: 18 },
      grid: { vertLines: { color: 'rgba(255,255,255,0.06)' }, horzLines: { color: 'rgba(255,255,255,0.06)' } }
    });
    var ser = lc.addAreaSeries({ lineColor: color, topColor: color + '66', bottomColor: color + '05', lineWidth: 3 });
    ser.setData(values.map(function (v, i) { return { time: i + 1, value: v }; }));
    lc.timeScale().fitContent();
    return lc;
  }

  if (lib === 'd3' && window.d3) {
    var W = cfg.width || 860, H = cfg.height || 520, m = { t: 40, r: 30, b: 60, l: 70 };
    var svg = window.d3.select(el).append('svg').attr('width', W).attr('height', H);
    var x = window.d3.scalePoint().domain(labels).range([m.l, W - m.r]);
    var y = window.d3.scaleLinear().domain([0, window.d3.max(values) * 1.15 || 1]).range([H - m.b, m.t]);
    svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')').call(window.d3.axisBottom(x)).selectAll('text').attr('fill', '#cbd5e1').attr('font-size', 20);
    svg.append('g').attr('transform', 'translate(' + m.l + ',0)').call(window.d3.axisLeft(y)).selectAll('text').attr('fill', '#cbd5e1').attr('font-size', 20);
    var line = window.d3.line().x(function (_, i) { return x(labels[i]); }).y(function (d) { return y(d); }).curve(window.d3.curveMonotoneX);
    svg.append('path').datum(values).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 5).attr('d', line);
    return svg;
  }

  if (lib === 'g2' && window.G2) {
    var g2 = new window.G2.Chart({ container: el, width: cfg.width || 860, height: cfg.height || 520, autoFit: false });
    var data = labels.map(function (l, i) { return { x: l, y: values[i] }; });
    (type === 'bar' ? g2.interval() : g2.line()).data(data).encode('x', 'x').encode('y', 'y').style('stroke', color).style('fill', color);
    g2.render();
    return g2;
  }

  if (lib === 'frappe' && window.frappe && window.frappe.Chart) {
    var fc = new window.frappe.Chart(el, {
      title: title,
      data: { labels: labels, datasets: [{ name: title || 'Value', values: values }] },
      type: type === 'bar' ? 'bar' : 'line',
      height: cfg.height || 460,
      colors: [color],
      animate: 0,
      lineOptions: { regionFill: type === 'area' ? 1 : 0, spline: 0, dotSize: 8, hideDots: 0 },
      axisOptions: { xIsSeries: true }
    });
    el.querySelectorAll('.x.axis text, .y.axis text').forEach(function (tx) { tx.style.fontSize = '18px'; tx.style.fontWeight = '700'; tx.style.fill = '#475569'; tx.style.fontFamily = 'inherit'; });
    el.querySelectorAll('.dataset-0 path.line-graph-path').forEach(function (p) { p.style.strokeWidth = '6px'; });
    return fc;
  }
  return null;
};
