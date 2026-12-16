// Draws a jellyfish out of thousands of drifting dots with WebGL.
// All positions are in a 500 x 500 space and scaled to fit the container.

const DOTS = 14000;
const FLOATS = 13;
const MAX_TRAILS = 6;
const PAD = 70; // room for dots that drift outside the container
const BOX = { x: 90, y: 10, w: 321, h: 480 }; // where the outline sits in jellyfish.png

const COLOURS = [
  [0, [255, 111, 145]],
  [0.2, [240, 72, 155]],
  [0.38, [193, 60, 192]],
  [0.62, [124, 75, 220]],
  [1, [79, 125, 240]],
];

const VERTEX = `
precision highp float;
attribute vec2 p, n;
attribute vec4 s;
attribute vec3 c;
attribute vec2 k;
uniform float t, age, zoom, heat, still;
uniform vec2 m, view, off;
varying vec4 col;

void main() {
  float T = t - age;

  // Pulse the bell and let the threads sway more the further down they are.
  float beat = sin(T * 2.0), u = k.x;
  vec2 axis = normalize(vec2(-0.42, 0.9)), side = vec2(axis.y, -axis.x), top = vec2(285.0, 90.0);
  float along = dot(p - top, axis), across = dot(p - top, side);
  across *= 1.0 + 0.065 * beat * smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(0.3, 0.7, u));
  along *= 1.0 - 0.03 * beat;
  float loose = smoothstep(0.26, 1.0, u);
  across += sin(T * 1.5 - u * 7.0 + k.y * 3.0) * 22.0 * loose + sin(T * 2.3 - u * 13.0) * 6.0 * loose;
  vec2 q = top + axis * (along - beat * 6.0) + side * across + vec2(0.0, sin(T * 0.7) * 6.0);

  // Soft, furry edge.
  float flick = pow(0.5 + 0.5 * sin(T * s.z * 1.7 + s.y), 7.0);
  q += n * s.x * (1.5 + 17.0 * flick * (0.45 + 0.55 * fract(s.y * 7.3))) * mix(1.0, 0.5, still);
  q += vec2(sin(T * 1.3 + s.y), cos(T * 1.1 + s.y * 1.7)) * 1.1;

  // Gather together when the page opens.
  float e = clamp((T - fract(s.y * 5.7) * 0.7) / 1.3, 0.0, 1.0);
  e = mix(1.0 - pow(1.0 - e, 3.0), 1.0, still);
  float spin = s.y * 3.0 + e * 2.0;
  q += vec2(cos(spin), sin(spin)) * (1.0 - e) * 190.0 * (0.4 + fract(s.y * 3.1));

  // Move away from the pointer.
  vec2 d = q - m;
  float l = length(d);
  q += d / (l + 0.01) * heat * 46.0 * pow(max(0.0, 1.0 - l / 92.0), 1.4);

  col = vec4(c, e * 0.95 * (1.0 - 0.55 * smoothstep(0.82, 1.0, u)));
  gl_PointSize = s.w * zoom * 1.62;
  vec2 z = (q * zoom + off) / view * 2.0 - 1.0;
  gl_Position = vec4(z.x, -z.y, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
varying vec4 col;
uniform float alpha;
void main() {
  float a = smoothstep(0.5, 0.34, length(gl_PointCoord - 0.5)) * col.a * alpha;
  gl_FragColor = vec4(col.rgb * a, a);
}`;

const ATTRIBUTES = [['p', 2], ['n', 2], ['s', 4], ['c', 3], ['k', 2]];
const UNIFORMS = ['t', 'age', 'zoom', 'heat', 'still', 'm', 'view', 'off', 'alpha'];

function colourAt(t) {
  const v = Math.max(0, Math.min(1, t));
  const i = Math.max(1, COLOURS.findIndex(([stop]) => v <= stop));
  const [a, from] = COLOURS[i - 1];
  const [b, to] = COLOURS[i];
  return from.map((x, j) => (x + ((to[j] - x) * (v - a)) / (b - a)) / 255);
}

async function readOutline(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 500;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, 500, 500);
  return Float32Array.from({ length: 250000 }, (_, i) => (data[i * 4] > 127 ? 1 : 0));
}

// Two passes of a box blur. Tells each dot how close to the edge it is.
function blur(mask, radius) {
  let from = mask.slice();
  let to = new Float32Array(mask.length);
  for (let pass = 0; pass < 2; pass++) {
    for (const [step, line] of [[1, 500], [500, 1]]) {
      for (let j = 0; j < 500; j++) {
        let sum = 0;
        for (let i = -radius; i < 500; i++) {
          if (i + radius < 500) sum += from[j * line + (i + radius) * step];
          if (i - radius - 1 >= 0) sum -= from[j * line + (i - radius - 1) * step];
          if (i >= 0) to[j * line + i * step] = sum / (2 * radius + 1);
        }
      }
      [from, to] = [to, from];
    }
  }
  return from;
}

async function makeDots(src) {
  const mask = await readOutline(src);
  const soft = blur(mask, 6);
  const inside = [];
  mask.forEach((v, i) => v && inside.push(i));
  const rand = Math.random;
  const dots = [];

  for (let tries = 0; dots.length < DOTS * FLOATS && tries < DOTS * 9; tries++) {
    const i = inside[Math.floor(rand() * inside.length)];
    const depth = soft[i];
    if (rand() > 0.42 + 0.9 * (1 - depth)) continue; // favour the thin threads
    const x = i % 500;
    const y = Math.floor(i / 500);
    const gx = (soft[i + 4] || 0) - (soft[i - 4] || 0);
    const gy = (soft[i + 2000] || 0) - (soft[i - 2000] || 0);
    const g = Math.hypot(gx, gy) || 1;
    const down = Math.max(0, Math.min(1, (y - BOX.y) / BOX.h));
    const edge = Math.min(1, (1 - depth) * 1.9) * (rand() < 0.3 ? 0.95 : 0.12);
    const size = (down < 0.3 ? 0.86 : 0.72) * (1.5 + rand() * 1.5);
    const tint = (rand() - 0.5) * 0.11;
    dots.push(
      x + rand(), y + rand(),
      -gx / g, -gy / g,
      edge, rand() * Math.PI * 2, 0.5 + rand() * 1.1, size,
      ...colourAt(down + (rand() - 0.5) * 0.08).map((v) => Math.max(0, Math.min(1, v + tint))),
      down, (x - BOX.x) / BOX.w,
    );
  }
  return new Float32Array(dots);
}

function buildProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// Starts the animation inside `box` and returns a function that stops it.
export function startJellyfish(box, src) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false });
  const program = gl && buildProgram(gl);
  if (!program) return () => {};

  const listeners = new AbortController();
  const observers = [];
  let frame = 0;
  let stopped = false;

  makeDots(src).then((dots) => {
    if (stopped) return;
    box.append(canvas);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
    let offset = 0;
    for (const [name, size] of ATTRIBUTES) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
      offset += size;
    }
    const u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.still, still ? 1 : 0);

    const start = performance.now();
    let last = start;
    let scale = 1;
    let left = 0;
    let top = 0;
    let pointer = [250, 250];
    let touching = 0;
    let heat = 0;
    let visible = true;
    let trails = still ? 0 : MAX_TRAILS;
    let pace = 16;

    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = box;
      const rect = box.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      const padX = Math.max(0, Math.floor(Math.min(PAD, rect.left, page - rect.right)));
      Object.assign(canvas.style, {
        left: `${-padX}px`, top: `${-PAD}px`, width: `${w + padX * 2}px`, height: `${h + PAD * 2}px`,
      });
      canvas.width = (w + padX * 2) * ratio;
      canvas.height = (h + PAD * 2) * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      scale = Math.min(w, h) / 500;
      left = (w - 500 * scale) / 2;
      top = (h - 500 * scale) / 2;
      gl.uniform2f(u.view, canvas.width, canvas.height);
      gl.uniform2f(u.off, (left + padX) * ratio, (top + PAD) * ratio);
      gl.uniform1f(u.zoom, scale * ratio);
    };

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      const time = still ? 40 : (now - start) / 1000;
      last = now;
      heat += (touching - heat) * Math.min(1, dt * 7);

      // Drop trails on slow devices to keep things smooth.
      pace = pace * 0.95 + dt * 50;
      if (pace > 30 && time > 2.5 && trails > 1) {
        trails--;
        pace = 18;
      }

      gl.uniform1f(u.t, time);
      gl.uniform1f(u.heat, heat);
      gl.uniform2f(u.m, pointer[0], pointer[1]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let i = trails; i >= 0; i--) {
        gl.uniform1f(u.age, i * 0.05);
        gl.uniform1f(u.alpha, i ? 0.24 * (1 - i / (trails + 1)) : 1);
        gl.drawArrays(gl.POINTS, 0, dots.length / FLOATS);
      }
    };

    const loop = (now) => {
      draw(now);
      if (visible) frame = requestAnimationFrame(loop);
    };

    const on = (names, handler) =>
      names.forEach((name) => box.addEventListener(name, handler, { signal: listeners.signal }));
    on(['pointermove', 'pointerdown'], (event) => {
      const rect = box.getBoundingClientRect();
      pointer = [(event.clientX - rect.left - left) / scale, (event.clientY - rect.top - top) / scale];
      touching = 1;
    });
    on(['pointerleave', 'pointerup', 'pointercancel'], () => { touching = 0; });

    const resize = new ResizeObserver(() => { fit(); draw(performance.now()); });
    resize.observe(box);
    observers.push(resize);

    fit();
    if (still) {
      draw(start);
      return;
    }
    // Pause while scrolled out of view.
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    });
    watch.observe(box);
    observers.push(watch);
  });

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    listeners.abort();
    observers.forEach((o) => o.disconnect());
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
