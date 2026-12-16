// Draws a jellyfish out of thousands of drifting dots with WebGL.
// Tap it and it squishes, ripples and sparks. Grab it and it can be dragged and thrown.
// All positions are in a 500 x 500 space and scaled to fit the container.

const DOTS = 14000;
const FLOATS = 13;
const MAX_TRAILS = 2;
const PAD = 240; // room above and below for throwing it around
const MAX_PIXELS = 4e6;
const POKES = 4; // how many taps can ripple at once
const SPARKS = 18; // per tap
const PATH = 32; // recent positions, so that the threads can trail behind
const PATH_STEP = 0.03; // seconds between them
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
uniform float t, age, zoom, heat, still, phase, rate, squash;
uniform vec2 m, view, off;
uniform vec3 path[${PATH}];   // x, y, tilt: now, then further back in time
uniform vec4 pokes[${POKES}]; // x, y, seconds since the tap, strength
uniform vec2 from[${POKES}];  // where the jellyfish was when it was tapped
varying vec4 col;

vec2 turn(vec2 v, float a) {
  return vec2(v.x * cos(a) - v.y * sin(a), v.x * sin(a) + v.y * cos(a));
}

vec3 pathAt(float ago) {
  float f = clamp(ago / ${PATH_STEP}, 0.0, ${PATH - 1}.0 - 0.01);
  int i = int(f);
  return mix(path[i], path[i + 1], fract(f));
}

void place(vec2 q, float size) {
  gl_PointSize = size * zoom * 1.62;
  vec2 z = (q * zoom + off) / view * 2.0 - 1.0;
  gl_Position = vec4(z.x, -z.y, 0.0, 1.0);
}

void spark() {
  int i = int(k.y + 0.5);
  float a = pokes[i].z - age, life = 0.7 + 0.8 * fract(s.y * 4.7);
  float left = clamp(1.0 - a / life, 0.0, 1.0) * step(0.0, a) * pokes[i].w;
  vec2 q = pokes[i].xy + from[i] + n * s.z * 120.0 * (1.0 - exp(-3.2 * a));
  q += vec2(sin(a * 5.0 + s.y) * 9.0, -34.0 * a * a);
  col = vec4(c, left);
  place(q, s.w * (0.4 + left));
}

void main() {
  if (k.x < 0.0) { spark(); return; }
  float T = t - age;

  // Pulse the bell and let the threads sway more the further down they are.
  float beat = sin(phase - age * rate), u = k.x;
  float bell = smoothstep(0.0, 0.2, u) * (1.0 - smoothstep(0.3, 0.7, u));
  vec2 axis = normalize(vec2(-0.42, 0.9)), side = vec2(axis.y, -axis.x), top = vec2(285.0, 90.0);
  float along = dot(p - top, axis), across = dot(p - top, side);
  across *= 1.0 + 0.065 * beat * bell + squash * 0.34 * (1.0 - smoothstep(0.3, 0.8, u));
  along *= 1.0 - 0.03 * beat - squash * 0.3;
  float loose = smoothstep(0.26, 1.0, u);
  across += sin(T * 1.5 - u * 7.0 + k.y * 3.0) * 22.0 * loose + sin(T * 2.3 - u * 13.0) * 6.0 * loose;
  vec2 q = top + axis * (along - beat * 6.0) + side * across + vec2(0.0, sin(T * 0.7) * 6.0);

  // Soft, furry edge.
  float flick = pow(0.5 + 0.5 * sin(T * s.z * 1.7 + s.y), 7.0);
  q += n * s.x * (1.5 + 17.0 * flick * (0.45 + 0.55 * fract(s.y * 7.3))) * mix(1.0, 0.5, still);
  q += vec2(sin(T * 1.3 + s.y), cos(T * 1.1 + s.y * 1.7)) * 1.1;

  // Ripples run out from each tap.
  float glow = 0.0;
  for (int i = 0; i < ${POKES}; i++) {
    float a = pokes[i].z - age;
    vec2 d = q - pokes[i].xy;
    float r = length(d), w = (r - a * 430.0) / 40.0;
    float wave = exp(-w * w) * exp(-a * 2.1) * step(0.0, a) * pokes[i].w;
    q += d / (r + 8.0) * wave * 13.0;
    glow += wave * 0.5;
  }

  // Follow where the bell has been. The threads are further behind.
  vec3 at = pathAt(age + 0.26 * pow(u, 1.3));
  q = top + turn(q - top, at.z) + at.xy;

  // Gather together when the page opens.
  float e = clamp((T - fract(s.y * 5.7) * 0.7) / 1.3, 0.0, 1.0);
  e = mix(1.0 - pow(1.0 - e, 3.0), 1.0, still);
  float spin = s.y * 3.0 + e * 2.0;
  q += vec2(cos(spin), sin(spin)) * (1.0 - e) * 190.0 * (0.4 + fract(s.y * 3.1));

  // Light up under the pointer.
  float near = length(q - m) / 62.0;
  glow = min(1.0, glow + heat * 0.4 * exp(-near * near));

  vec3 lit = mix(vec3(1.0, 0.72, 0.2), vec3(1.0, 0.45, 0.35), fract(s.y * 1.9));
  col = vec4(mix(c, lit, glow * 0.8), e * 0.95 * (1.0 - 0.55 * smoothstep(0.82, 1.0, u)));
  place(q, s.w * (1.0 + glow * 0.35));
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
const UNIFORMS = [
  't', 'age', 'zoom', 'heat', 'still', 'phase', 'rate', 'squash', 'm', 'view', 'off', 'path', 'pokes', 'from', 'alpha',
];

// Is this point on (or right next to) the jellyfish? Measured from a line down its middle.
function onJellyfish(x, y) {
  const [ax, ay, bx, by] = [290, 90, 150, 440];
  const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < 115;
}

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

  // Sparks stay hidden until a tap. A negative k.x marks them, k.y is the tap they belong to.
  for (let i = 0; i < POKES * SPARKS; i++) {
    const angle = rand() * Math.PI * 2;
    const colour = rand() < 0.4 ? [1, 0.7, 0.2] : colourAt(rand() * 0.8);
    dots.push(
      0, 0, Math.cos(angle), Math.sin(angle),
      0, rand() * Math.PI * 2, 0.25 + rand(), 1.6 + rand() * 1.6,
      ...colour, -1, i % POKES,
    );
  }
  return new Float32Array(dots);
}

// How the jellyfish moves as a whole: a floaty spring that can be held, thrown and squeezed.
function createBody() {
  const body = { x: 0, y: 0, vx: 0, vy: 0, tilt: 0, vtilt: 0, squash: 0, vsquash: 0, phase: 0, rate: 2, hold: null };
  let history = [[0, 0, 0, 0]];
  const trail = new Float32Array(PATH * 3);

  const step = (dt) => {
    const [tx, ty, pull, drag] = body.hold ? [...body.hold, 110, 19] : [0, 0, 14, 4.6];
    body.vx += ((tx - body.x) * pull - body.vx * drag) * dt;
    body.vy += ((ty - body.y) * pull - body.vy * drag) * dt;
    body.x += body.vx * dt;
    body.y += body.vy * dt;

    // Lean into the direction of travel (at rest it points up and to the right).
    const speed = Math.hypot(body.vx, body.vy);
    let lean = Math.atan2(body.vy, body.vx) - Math.atan2(-0.9, 0.42);
    lean = Math.atan2(Math.sin(lean), Math.cos(lean));
    const goal = Math.max(-1, Math.min(1, lean)) * Math.min(1, speed / 900) * 0.5;
    body.vtilt += ((goal - body.tilt) * 70 - body.vtilt * 10) * dt;
    body.tilt += body.vtilt * dt;

    // Stretch when fast, wobble like jelly when squeezed.
    const stretch = -Math.min(0.22, speed / 4200);
    body.vsquash += ((stretch - body.squash) * 190 - body.vsquash * 8) * dt;
    body.squash += body.vsquash * dt;

    body.rate += (2 + Math.min(3, speed / 140) - body.rate) * Math.min(1, dt * 4);
    body.phase += body.rate * dt;
  };

  body.update = (dt, now) => {
    for (let left = dt; left > 0; left -= 1 / 120) step(Math.min(left, 1 / 120));
    history.unshift([now, body.x, body.y, body.tilt]);
    while (history.length > 2 && now - history[history.length - 2][0] > PATH * PATH_STEP) history.pop();
  };

  // Positions at evenly spaced moments in the past, for the shader.
  body.trail = (now) => {
    let i = 0;
    for (let n = 0; n < PATH; n++) {
      const when = now - n * PATH_STEP;
      while (i < history.length - 2 && history[i + 1][0] > when) i++;
      const a = history[i];
      const b = history[Math.min(i + 1, history.length - 1)];
      const mix = a[0] === b[0] ? 0 : Math.max(0, Math.min(1, (a[0] - when) / (a[0] - b[0])));
      for (let j = 0; j < 3; j++) trail[n * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * mix;
    }
    return trail;
  };

  return body;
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
    let grab = null;
    let nextPoke = 0;
    const body = createBody();
    const pokes = Array.from({ length: POKES }, () => ({ x: 0, y: 0, dx: 0, dy: 0, at: -99, strength: 0 }));
    let visible = true;
    let trails = still ? 0 : MAX_TRAILS;
    let pace = 16;

    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box;
      const rect = box.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      const padTop = Math.min(PAD, Math.max(0, rect.top + window.scrollY));
      const height = padTop + h + PAD;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (page * height)));
      Object.assign(canvas.style, {
        left: `${-rect.left}px`, top: `${-padTop}px`, width: `${page}px`, height: `${height}px`,
      });
      canvas.width = page * ratio;
      canvas.height = height * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      scale = Math.min(w, h) / 500;
      left = (w - 500 * scale) / 2;
      top = (h - 500 * scale) / 2;
      gl.uniform2f(u.view, canvas.width, canvas.height);
      gl.uniform2f(u.off, (left + rect.left) * ratio, (top + padTop) * ratio);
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

      if (!still) body.update(dt, time);
      gl.uniform3fv(u.path, body.trail(time));
      gl.uniform4fv(u.pokes, pokes.flatMap((p) => [p.x, p.y, time - p.at, p.strength]));
      gl.uniform2fv(u.from, pokes.flatMap((p) => [p.dx, p.dy]));
      gl.uniform1f(u.phase, body.phase);
      gl.uniform1f(u.rate, body.rate);
      gl.uniform1f(u.squash, body.squash);
      gl.uniform1f(u.t, time);
      gl.uniform1f(u.heat, heat);
      gl.uniform2f(u.m, pointer[0], pointer[1]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // The faint after-image is only for drifting. It fades out as soon as it is dragged or thrown.
      const calm = body.hold ? 0 : Math.max(0, 1 - Math.hypot(body.vx, body.vy) / 120);
      for (let i = calm ? trails : 0; i >= 0; i--) {
        gl.uniform1f(u.age, i * 0.05);
        gl.uniform1f(u.alpha, i ? 0.2 * calm * (1 - i / (trails + 1)) : 1);
        gl.drawArrays(gl.POINTS, 0, dots.length / FLOATS);
      }
    };

    const loop = (now) => {
      draw(now);
      if (visible) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => { fit(); draw(performance.now()); });
    resize.observe(box);
    observers.push(resize);

    fit();
    if (still) {
      draw(start);
      return;
    }

    const toJellyfish = ({ clientX, clientY }) => {
      const rect = box.getBoundingClientRect();
      return [(clientX - rect.left - left) / scale, (clientY - rect.top - top) / scale];
    };
    const hit = ([x, y]) => onJellyfish(x - body.x, y - body.y);
    const poke = ([x, y], strength) => {
      pokes[nextPoke] = {
        x: x - body.x, y: y - body.y, dx: body.x, dy: body.y, at: (performance.now() - start) / 1000, strength,
      };
      nextPoke = (nextPoke + 1) % POKES;
      body.vsquash += 3.8 * strength;
      navigator.vibrate?.(8);
    };
    const on = (names, handler, options) =>
      names.forEach((name) => box.addEventListener(name, handler, { signal: listeners.signal, ...options }));

    on(['pointerdown'], (event) => {
      const point = toJellyfish(event);
      if (grab || !hit(point)) return;
      grab = { id: event.pointerId, from: point, at: [body.x, body.y], moved: 0 };
      body.hold = [body.x, body.y];
      pointer = point;
      touching = 1;
      poke(point, 1);
      box.setPointerCapture(event.pointerId);
      box.classList.add('held');
    });
    on(['pointermove'], (event) => {
      const point = toJellyfish(event);
      if (grab && event.pointerId !== grab.id) return;
      pointer = point;
      touching = grab || event.pointerType === 'mouse' ? 1 : 0;
      if (!grab) {
        box.classList.toggle('near', hit(point));
        return;
      }
      // Gets harder to pull the further it goes.
      const dx = grab.at[0] + point[0] - grab.from[0];
      const dy = grab.at[1] + point[1] - grab.from[1];
      const far = Math.hypot(dx, dy);
      grab.moved = Math.max(grab.moved, Math.hypot(point[0] - grab.from[0], point[1] - grab.from[1]));
      body.hold = [dx / (1 + far / 300), dy / (1 + far / 300)];
    });
    const release = (event) => {
      if (!grab || event.pointerId !== grab.id) {
        if (!grab) touching = 0;
        return;
      }
      if (grab.moved < 12) {
        // A tap makes it jet away from its threads.
        body.vx += 50;
        body.vy -= 105;
      }
      grab = null;
      body.hold = null;
      touching = 0;
      box.classList.remove('held');
    };
    on(['pointerup', 'pointercancel', 'pointerleave'], release);

    // A finger on the jellyfish plays with it. Anywhere else still scrolls the page.
    on(['touchstart'], (event) => {
      if (event.touches.length === 1 && event.cancelable && hit(toJellyfish(event.touches[0]))) {
        event.preventDefault();
      }
    }, { passive: false });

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
