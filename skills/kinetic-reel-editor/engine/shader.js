'use strict';
/* Lightweight deterministic WebGL Shader helper (pure WebGL, zero React/Vue required).
   Usage: const sh = createShaderBg(canvas, { colorA: '#0b1020', colorB: '#1d4ed8', colorC: '#7c3aed' }); sh.draw(t); */
window.createShaderBg = function (canvas, opts) {
  opts = opts || {};
  var gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) return { draw: function () {} };

  function hex(c) {
    c = (c || '#0b1020').replace('#', '');
    return [parseInt(c.slice(0, 2), 16) / 255, parseInt(c.slice(2, 4), 16) / 255, parseInt(c.slice(4, 6), 16) / 255];
  }
  var cA = hex(opts.colorA || '#0b1020');
  var cB = hex(opts.colorB || '#1e3a8a');
  var cC = hex(opts.colorC || '#6d28d9');

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = 'precision mediump float;uniform vec2 r;uniform float t;uniform vec3 cA,cB,cC;' +
    'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*2.-1.;' +
    'float w1=0.5+0.5*sin(q.x*2.1+t*0.7+sin(q.y*1.9-t*0.5));' +
    'float w2=0.5+0.5*cos(q.y*2.4-t*0.6+cos(q.x*1.7+t*0.4));' +
    'vec3 col=mix(cA,cB,smoothstep(0.2,0.9,w1)*0.65);' +
    'col=mix(col,cC,smoothstep(0.35,0.95,w2)*0.45);' +
    'float glow=exp(-length(q-vec2(0.25*sin(t*0.4),0.2*cos(t*0.3)))*1.8);' +
    'col+=glow*0.09*cB;gl_FragColor=vec4(col,1.);}';

  function comp(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, comp(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uR = gl.getUniformLocation(prog, 'r');
  var uT = gl.getUniformLocation(prog, 't');
  gl.uniform3fv(gl.getUniformLocation(prog, 'cA'), cA);
  gl.uniform3fv(gl.getUniformLocation(prog, 'cB'), cB);
  gl.uniform3fv(gl.getUniformLocation(prog, 'cC'), cC);

  return {
    draw: function (t) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, t || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
};
