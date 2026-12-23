// The napkin: one square of linen built in code. It folds in quarters and opens again without the
// weave stretching, carries a monogram stitched thread by thread, and is lit like a flat-lay photo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const SIZE = 0.45; // metres, a dinner napkin
const HALF = SIZE / 2;
/** Where the monogram sits (the free corner of the folded square) and the side of its stitched area. */
export const MONO = { x: 0.12, y: -0.12, size: 0.1 };
/**
 * Where a customer can have it stitched, as the shop offers: centre, and turn (radians, the letters'
 * tops toward the middle of the napkin for the diagonal). `quarter` places show on the folded square.
 */
export const PLACES = {
  right: { x: MONO.x, y: MONO.y, angle: 0, quarter: true },
  center: { x: 0, y: MONO.y, angle: 0, quarter: false },
  left: { x: -MONO.x, y: MONO.y, angle: 0, quarter: false },
  diagonal: { x: 0.128, y: -0.128, angle: Math.PI / 4, quarter: true },
};
/** Centre of the quarter that stays in front when the napkin is folded. */
export const QUARTER = { x: HALF / 2, y: -HALF / 2 };

const SEG = 140;
const R1 = 0.004; // radius of the first fold
const R2 = 0.0105; // the second fold wraps two layers, so it is rounder
// Nobody folds dead centre: the creases sit a few millimetres off, so the back layers peek out.
const FOLD_V = -0.003;
const FOLD_U = 0.004;
const PITCH = 0.0005; // one thread
const WEAVE_THREADS = 32;
const EMB_PX = 1024;
const FOV = 30;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function dataTexture(data, size, { repeat = false, srgb = false } = {}) {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * One tile of plain weave, thread by thread: every thread has its own width and tone, linen's
 * slubs thicken a few of them, and warp and weft pass over and under each other.
 * Packed as rg = normal, b = tone, a = height.
 */
function bakeWeave(size = 512) {
  const NT = WEAVE_THREADS;
  const cell = size / NT;
  const rand = mulberry32(11);
  const thread = () => ({
    width: 0.8 + 0.17 * rand(),
    tone: rand(),
    slubAt: rand(),
    slub: rand() < 0.3 ? 0.12 + 0.22 * rand() : 0,
    phase: rand() * 6.283,
  });
  const warp = Array.from({ length: NT }, thread);
  const weft = Array.from({ length: NT }, thread);
  const wrap = (d) => Math.abs(d - Math.round(d));
  const H = new Float32Array(size * size);
  const T = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const A = Math.floor(x / cell);
      const B = Math.floor(y / cell);
      const fx = (x + 0.5) / cell - A - 0.5;
      const fy = (y + 0.5) / cell - B - 0.5;
      const over = (A + B) & 1 ? 0.45 : -0.45;
      const wa = warp[A];
      const wb = weft[B];
      const widthA = wa.width * (1 + wa.slub * Math.exp(-((wrap(y / size - wa.slubAt) / 0.08) ** 2)));
      const widthB = wb.width * (1 + wb.slub * Math.exp(-((wrap(x / size - wb.slubAt) / 0.08) ** 2)));
      const ca = Math.sqrt(Math.max(0, 1 - (fx / (0.5 * widthA)) ** 2));
      const cb = Math.sqrt(Math.max(0, 1 - (fy / (0.5 * widthB)) ** 2));
      // Spun yarn has a twist: a faint diagonal ripple along each thread.
      const twistA = 0.05 * Math.sin(6.283 * ((5 * y) / cell / NT * 8 + 1.3 * fx) + wa.phase);
      const twistB = 0.05 * Math.sin(6.283 * ((5 * x) / cell / NT * 8 + 1.3 * fy) + wb.phase);
      const ha = ca * (0.55 + over * Math.cos(Math.PI * fy) + twistA);
      const hb = cb * (0.55 - over * Math.cos(Math.PI * fx) + twistB);
      const i = y * size + x;
      H[i] = Math.max(ha, hb);
      const tone = ha > hb ? wa.tone : wb.tone;
      T[i] = (0.86 + 0.28 * tone) * (0.5 + 0.5 * smooth(0.05, 0.85, H[i]));
    }
  }
  const out = new Uint8Array(size * size * 4);
  const S = 2.2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const l = H[y * size + ((x + size - 1) % size)];
      const r = H[y * size + ((x + 1) % size)];
      const d = H[((y + size - 1) % size) * size + x];
      const u = H[((y + 1) % size) * size + x];
      let nx = (l - r) * S;
      let ny = (d - u) * S;
      const inv = 1 / Math.hypot(nx, ny, 1);
      nx *= inv;
      ny *= inv;
      out[i * 4] = (nx * 0.5 + 0.5) * 255;
      out[i * 4 + 1] = (ny * 0.5 + 0.5) * 255;
      out[i * 4 + 2] = Math.min(255, T[i] * 0.8 * 255);
      out[i * 4 + 3] = H[i] * 255;
    }
  }
  return dataTexture(out, size, { repeat: true });
}

/**
 * Yarn irregularity across the whole napkin, one texel per thread: some threads run a little
 * thicker or paler along their length. This is what makes linen read as linen from a step back.
 */
function bakeYarn(size = 1024) {
  const rand = mulberry32(5);
  const line = () => ({
    base: rand() - 0.5,
    amp: rand() < 0.22 ? 0.5 + rand() : 0.15 * rand(),
    f: 1 + Math.floor(rand() * 5),
    ph: rand() * 6.283,
  });
  const warp = Array.from({ length: size }, line);
  const weft = Array.from({ length: size }, line);
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const wb = weft[y];
    for (let x = 0; x < size; x++) {
      const wa = warp[x];
      const a = wa.base * 0.5 + wa.amp * Math.max(0, Math.sin((y / size) * 6.283 * wa.f + wa.ph)) ** 3;
      const b = wb.base * 0.5 + wb.amp * Math.max(0, Math.sin((x / size) * 6.283 * wb.f + wb.ph)) ** 3;
      const blotch = 0.12 * Math.sin(x * 0.011 + 1.7) * Math.sin(y * 0.009 + 0.4);
      const v = 0.5 + 0.3 * a + 0.3 * b + blotch;
      const i = (y * size + x) * 4;
      out[i] = out[i + 1] = out[i + 2] = Math.max(0, Math.min(255, v * 255));
      out[i + 3] = 255;
    }
  }
  return dataTexture(out, size);
}

// ---------- The monogram ----------

/** The lettering styles a customer can choose. Every face covers Latin and Cyrillic. */
export const STYLES = {
  script: { font: '"Great Vibes"', weight: 400, italic: false, caps: true, bold: 5, track: 0 },
  italic: { font: '"Cormorant Garamond"', weight: 600, italic: true, caps: true, bold: 3.5, track: 0.02 },
  roman: { font: '"Cormorant Garamond"', weight: 600, italic: false, caps: true, bold: 3.5, track: 0.1 },
};

function boxBlur(src, size, radius, passes = 2) {
  const a = Float32Array.from(src);
  const b = new Float32Array(size * size);
  const w = radius * 2 + 1;
  const clamp = (v) => Math.min(size - 1, Math.max(0, v));
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < size; y++) {
      const row = y * size;
      let sum = 0;
      for (let x = -radius; x <= radius; x++) sum += a[row + clamp(x)];
      for (let x = 0; x < size; x++) {
        b[row + x] = sum / w;
        sum += a[row + clamp(x + radius + 1)] - a[row + clamp(x - radius)];
      }
    }
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let y = -radius; y <= radius; y++) sum += b[clamp(y) * size + x];
      for (let y = 0; y < size; y++) {
        a[y * size + x] = sum / w;
        sum += b[clamp(y + radius + 1) * size + x] - b[clamp(y - radius) * size + x];
      }
    }
  }
  return a;
}

function drawFrame(ctx, frame, S) {
  const c = S / 2;
  ctx.lineCap = 'round';
  if (frame === 'ring') {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(c, c, S * 0.43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(c, c, S * 0.395, 0, Math.PI * 2);
    ctx.stroke();
  } else if (frame === 'laurel') {
    // Two sprays of leaves that rise from the bottom and almost meet at the top.
    for (const side of [-1, 1]) {
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI / 2 + side * (0.12 + (i / 40) * 2.55);
        const x = c + Math.cos(a) * S * 0.41;
        const y = c + Math.sin(a) * S * 0.41;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      for (let i = 0; i < 11; i++) {
        const a = Math.PI / 2 + side * (0.3 + (i / 10) * 2.3);
        const x = c + Math.cos(a) * S * 0.41;
        const y = c + Math.sin(a) * S * 0.41;
        const along = a + (side * Math.PI) / 2;
        const len = S * (0.062 - 0.002 * i);
        for (const lean of [-0.75, 0.75]) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(along + lean * side);
          ctx.beginPath();
          ctx.ellipse(len * 0.62, 0, len * 0.6, len * 0.21, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }
}

/** Draw the letters (and frame) white on black: the area to be stitched. */
function drawMonogram(ctx, { letters, style, frame }) {
  const S = EMB_PX;
  const st = STYLES[style] ?? STYLES.script;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  drawFrame(ctx, frame, S);

  const chars = [...(st.caps ? letters.toUpperCase() : letters)].slice(0, 3);
  if (!chars.length) return;
  const room = frame === 'none' ? 0.84 : 0.56;
  const font = (px) => `${st.italic ? 'italic ' : ''}${st.weight} ${px}px ${st.font}, serif`;
  // The classic three-letter monogram: the middle letter (the surname) stands taller.
  const scaleOf = (i) => (chars.length === 3 && i === 1 ? 1.34 : 1);
  const base = 400;
  const measure = () => {
    let width = 0;
    let top = 0;
    let bottom = 0;
    const xs = [];
    chars.forEach((ch, i) => {
      ctx.font = font(base * scaleOf(i));
      const m = ctx.measureText(ch);
      xs.push(width + m.actualBoundingBoxLeft);
      width += m.actualBoundingBoxLeft + m.actualBoundingBoxRight + (i < chars.length - 1 ? base * (st.track + 0.03) : 0);
      top = Math.max(top, m.actualBoundingBoxAscent);
      bottom = Math.max(bottom, m.actualBoundingBoxDescent);
    });
    return { width, top, bottom, xs };
  };
  const m = measure();
  const k = Math.min((S * room) / m.width, (S * room * 0.82) / (m.top + m.bottom));
  ctx.save();
  ctx.translate(S / 2 - (m.width * k) / 2, S / 2 + ((m.top - m.bottom) * k) / 2);
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineWidth = (st.bold * 2) / k;
  ctx.textBaseline = 'alphabetic';
  chars.forEach((ch, i) => {
    ctx.font = font(base * scaleOf(i));
    // Stitching cannot hold a hairline, so every stroke is thickened to at least a millimetre.
    ctx.strokeText(ch, m.xs[i], 0);
    ctx.fillText(ch, m.xs[i], 0);
  });
  ctx.restore();
}

/**
 * Turn the drawn area into satin stitch: parallel threads laid across each stroke, each one rising
 * from a needle hole, arching over the padding and going back down.
 * Packed as rg = normal, b = thread tone (or the pucker shadow outside), a = coverage.
 */
function bakeStitches(ctx) {
  const S = EMB_PX;
  const px = ctx.getImageData(0, 0, S, S).data;
  const M = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) M[i] = px[i * 4] / 255;

  const rand = mulberry32(23);
  const angle = (24 * Math.PI) / 180;
  const dx = Math.cos(angle);
  const dy = -Math.sin(angle);
  const nx = Math.sin(angle);
  const ny = Math.cos(angle);
  const pitch = 3.1; // px between threads, about a third of a millimetre
  const maxLen = 62; // a satin stitch longer than ~7 mm is split
  const jMin = Math.floor(Math.min(0, S * nx, S * ny, S * (nx + ny)) / pitch) - 1;
  const jMax = Math.ceil(Math.max(0, S * nx, S * ny, S * (nx + ny)) / pitch) + 1;
  const tMin = Math.floor(Math.min(0, S * dx, S * dy, S * (dx + dy))) - 2;
  const tMax = Math.ceil(Math.max(0, S * dx, S * dy, S * (dx + dy))) + 2;
  const rows = new Array(jMax - jMin + 1);
  for (let j = jMin; j <= jMax; j++) {
    const runs = [];
    let start = null;
    const stagger = rand() * maxLen;
    for (let t = tMin; t <= tMax; t++) {
      const x = Math.round(t * dx + j * pitch * nx);
      const y = Math.round(t * dy + j * pitch * ny);
      const inside = x >= 0 && y >= 0 && x < S && y < S && M[y * S + x] > 0.5;
      if (inside && start === null) start = t;
      if (!inside && start !== null) {
        let a = start + (rand() - 0.5) * 1.6;
        const end = t - 1 + (rand() - 0.5) * 1.6;
        // Long spans are broken into shorter stitches, staggered row to row like brickwork.
        let cut = a + ((stagger + j * 17) % maxLen) * 0.5 + maxLen * 0.5;
        while (end - a > maxLen) {
          runs.push(a, cut, 0.8 + 0.36 * rand());
          a = cut;
          cut += maxLen * (0.7 + 0.3 * rand());
          if (end - a <= maxLen) break;
        }
        runs.push(a, end, 0.8 + 0.36 * rand());
        start = null;
      }
    }
    rows[j - jMin] = runs;
  }

  const pad = boxBlur(M, S, 9);
  const halo = boxBlur(M, S, 22);
  const H = new Float32Array(S * S);
  const T = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (M[i] < 0.02) continue;
      const t = x * dx + y * dy;
      const jf = (x * nx + y * ny) / pitch;
      const j = Math.round(jf);
      const w = (jf - j) * 2;
      const runs = rows[j - jMin];
      let along = 0.1;
      let tone = 0.8;
      for (let r = 0; r < runs.length; r += 3) {
        if (t >= runs[r] - 1 && t <= runs[r + 1] + 1) {
          const q = Math.min(1, Math.max(0, (t - runs[r]) / Math.max(1, runs[r + 1] - runs[r])));
          along = Math.sqrt(Math.sin(Math.PI * q));
          tone = runs[r + 2];
          break;
        }
      }
      const cross = Math.sqrt(Math.max(0, 1 - w * w * 0.94));
      H[i] = M[i] * ((0.3 + 0.7 * along) * (0.4 + 0.6 * cross) * 0.62 + 1.25 * pad[i] * pad[i]);
      T[i] = tone * (0.66 + 0.34 * cross) * (0.8 + 0.2 * along);
    }
  }

  const out = new Uint8Array(S * S * 4);
  const K = 2.4;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const l = H[y * S + Math.max(0, x - 1)];
      const r = H[y * S + Math.min(S - 1, x + 1)];
      const u = H[Math.max(0, y - 1) * S + x];
      const d = H[Math.min(S - 1, y + 1) * S + x];
      let vx = (l - r) * K;
      let vy = (u - d) * K;
      const inv = 1 / Math.hypot(vx, vy, 1);
      vx *= inv;
      vy *= inv;
      out[i * 4] = (vx * 0.5 + 0.5) * 255;
      out[i * 4 + 1] = (vy * 0.5 + 0.5) * 255;
      const shade = Math.min(1, halo[i] * 2.2);
      out[i * 4 + 2] = 255 * (M[i] > 0.02 ? Math.min(1, T[i] * 0.8) * M[i] + shade * (1 - M[i]) : shade);
      out[i * 4 + 3] = M[i] * 255;
    }
  }
  return out;
}

// ---------- The cloth ----------

function clothMaterial(weave, yarn, emb) {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0,
    sheen: 0.45,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xfffaf0).multiplyScalar(0.62),
    side: THREE.DoubleSide,
    normalMap: weave,
    normalScale: new THREE.Vector2(1.0, 1.0),
  });
  const uniforms = {
    uEmb: { value: emb },
    uYarn: { value: yarn },
    uEmbRect: { value: new THREE.Vector4(MONO.x, MONO.y, MONO.size, 0) },
    uThread: { value: new THREE.Color(0x8a6f48) },
    uHalf: { value: HALF },
    uEdge: { value: 0 },
    uCrease: { value: 0 },
    uRelief: { value: 2.1 },
    uFoldAt: { value: new THREE.Vector2(FOLD_U, FOLD_V) },
  };
  material.userData.uniforms = uniforms;
  material.customProgramCacheKey = () => 'linen-napkin';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec2 vCloth;\nvoid main() {\n  vCloth = uv;')
    ;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        /* glsl */ `
        uniform sampler2D uEmb;
        uniform sampler2D uYarn;
        uniform vec4 uEmbRect;
        uniform vec3 uThread;
        uniform float uHalf;
        uniform int uEdge;
        uniform float uCrease;
        uniform float uRelief;
        uniform vec2 uFoldAt;
        varying vec2 vCloth;
        // A point on the cloth, in the monogram's own square (turned with it, 0…1, y down).
        vec2 embAt( vec2 p ) {
          vec2 d = p - uEmbRect.xy;
          float c = cos( uEmbRect.w );
          float s = sin( uEmbRect.w );
          d = vec2( c * d.x + s * d.y, c * d.y - s * d.x );
          return vec2( d.x, - d.y ) / uEmbRect.z + 0.5;
        }
        void main() {`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        #include <map_fragment>
        // Cloth coordinates are metres on the unfolded napkin, so the weave never stretches in a fold.
        // The slight blur bias keeps threads near pixel size from shimmering into moire.
        vec4 wv = texture2D( normalMap, vNormalMapUv, 0.6 );
        float yarn = texture2D( uYarn, vCloth / ( 2.0 * uHalf ) + 0.5 ).r;
        diffuseColor.rgb *= ( 0.6 + 0.5 * wv.b ) * ( 0.9 + 0.2 * yarn );

        vec2 ec = embAt( vCloth );
        vec4 em = texture2D( uEmb, ec );
        float embIn = step( 0.0, ec.x ) * step( ec.x, 1.0 ) * step( 0.0, ec.y ) * step( ec.y, 1.0 );
        float embMask = em.a * embIn;
        float pucker = em.b * ( 1.0 - em.a ) * embIn;

        // The hem: a doubled band along every edge, closed by a row of hemstitch, a plain seam,
        // or (third finish) a satin line in the thread colour set a little further in.
        vec2 ac = abs( vCloth );
        float dEdge = uHalf - max( ac.x, ac.y );
        float along = ac.x > ac.y ? vCloth.y : vCloth.x;
        float fwE = fwidth( dEdge ) + 1e-5;
        float hem = 1.0 - smoothstep( 0.027, 0.027 + fwE, dEdge );
        float satinBand = 0.0;
        float satinTone = 1.0;
        if ( uEdge == 0 ) {
          float band = smoothstep( 0.0271 - fwE, 0.0271, dEdge ) * ( 1.0 - smoothstep( 0.0297, 0.0297 + fwE, dEdge ) );
          float cu = along / 0.0024;
          float cell = fract( cu );
          float hole = smoothstep( 0.2, 0.34, cell ) * ( 1.0 - smoothstep( 0.66, 0.8, cell ) );
          // Up close the holes are real holes; from a step back they blend into a soft grey line.
          float far = smoothstep( 0.25, 0.8, fwidth( cu ) );
          float across = smoothstep( 0.0271, 0.0276, dEdge ) * ( 1.0 - smoothstep( 0.0292, 0.0297, dEdge ) );
          if ( far < 0.5 && hole * across > 0.5 ) discard;
          hole = mix( hole * across, 0.42, far );
          diffuseColor.rgb *= 1.0 - 0.5 * band * hole;
        } else {
          float cu = along / 0.0022;
          float dash = smoothstep( 0.1, 0.2, fract( cu ) ) * ( 1.0 - smoothstep( 0.62, 0.72, fract( cu ) ) );
          dash = mix( dash, 0.5, smoothstep( 0.3, 0.9, fwidth( cu ) ) );
          float seam = 1.0 - smoothstep( 0.0002, 0.0005 + fwE, abs( dEdge - 0.0262 ) );
          diffuseColor.rgb *= 1.0 - 0.2 * seam * dash;
        }
        if ( uEdge == 2 ) {
          satinBand = smoothstep( 0.0400 - fwE, 0.0400, dEdge ) * ( 1.0 - smoothstep( 0.0436, 0.0436 + fwE, dEdge ) );
          float cu = along / 0.00034;
          float st = 0.72 + 0.28 * sin( 3.14159 * fract( cu ) );
          satinTone = mix( st, 0.9, smoothstep( 0.3, 0.9, fwidth( cu ) ) );
          satinTone *= 0.8 + 0.2 * sin( 3.14159 * clamp( ( dEdge - 0.0400 ) / 0.0036, 0.0, 1.0 ) );
        }
        diffuseColor.rgb *= 1.0 + 0.035 * hem;
        diffuseColor.rgb *= 1.0 - 0.3 * pucker;
        // Raised thread throws a small shadow on the linen, away from the light.
        float thrown = texture2D( uEmb, embAt( vCloth + vec2( -0.0045, 0.0055 ) * uEmbRect.z ), 1.5 ).a * embIn;
        diffuseColor.rgb *= 1.0 - 0.34 * thrown * ( 1.0 - em.a );
        diffuseColor.rgb = mix( diffuseColor.rgb, uThread * ( 0.3 + 0.95 * em.b ), embMask );
        diffuseColor.rgb = mix( diffuseColor.rgb, uThread * satinTone, satinBand );
        float threadMask = max( embMask, satinBand );
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = mix( roughnessFactor, 0.3, threadMask );
        `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        vec3 mapN = vec3( ( wv.rg * 2.0 - 1.0 ) * normalScale, 1.0 );
        vec2 en = ( em.rg * 2.0 - 1.0 ) * vec2( 1.0, -1.0 ) * uRelief;
        en = mat2( cos( uEmbRect.w ), sin( uEmbRect.w ), - sin( uEmbRect.w ), cos( uEmbRect.w ) ) * en;
        mapN.xy = mix( mapN.xy, en, embMask );
        // Pressed fold lines stay in the linen after it is opened.
        vec2 cr = ( vCloth - uFoldAt ) / 0.0034;
        mapN.xy += uCrease * 1.3 * cr * exp( - cr * cr );
        // The step where the hem's second layer begins.
        vec2 edgeN = ac.x > ac.y ? vec2( sign( vCloth.x ), 0.0 ) : vec2( 0.0, sign( vCloth.y ) );
        float q = ( dEdge - 0.027 ) / 0.0011;
        mapN.xy += edgeN * 0.55 * q * exp( - q * q );
        normal = normalize( tbn * normalize( mapN ) );
        `,
      )
      .replace(
        '#include <lights_physical_fragment>',
        /* glsl */ `
        #include <lights_physical_fragment>
        material.sheenColor = mix( material.sheenColor, uThread * 0.6 + 0.4, threadMask );
        material.sheenRoughness = mix( material.sheenRoughness, 0.32, threadMask );
        `,
      );
  };
  return material;
}

/**
 * Bend one side of the sheet back around a rounded crease. `d` is the distance from the crease on
 * the folding side, `z` the height the point already has. Arc length is kept, so nothing stretches.
 * `kappa` lets the swinging flap trail behind its hinge the way cloth does.
 */
const bent = [0, 0];
function bend(d, z, phi, r, kappa) {
  const th = Math.min(d / r, phi);
  const s = d - r * th;
  let ic = 0;
  let iz = 0;
  if (s > 0) {
    if (Math.abs(kappa) < 1e-3) {
      ic = s * Math.cos(phi);
      iz = s * Math.sin(phi);
    } else {
      ic = (Math.sin(phi + kappa * s) - Math.sin(phi)) / kappa;
      iz = (Math.cos(phi) - Math.cos(phi + kappa * s)) / kappa;
    }
  }
  bent[0] = (r + z) * Math.sin(th) + ic;
  bent[1] = -r + (r + z) * Math.cos(th) - iz;
}

export function createLinen(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 20);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xefe9de, 0.62);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff8ee, 2.35);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -0.42;
  key.shadow.camera.right = key.shadow.camera.top = 0.42;
  key.shadow.camera.near = 0.1;
  key.shadow.camera.far = 3;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.0018;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const KEY_DIR = new THREE.Vector3(-0.62, 0.78, 0.74).normalize();

  // Geometry: a grid whose uv is the rest position in metres.
  const geometry = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  const pos = geometry.attributes.position;
  const rest = new Float32Array(pos.count * 2);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    rest[i * 2] = pos.getX(i);
    rest[i * 2 + 1] = pos.getY(i);
    uv.setXY(i, pos.getX(i), pos.getY(i));
  }
  uv.needsUpdate = true;
  pos.setUsage(THREE.DynamicDrawUsage);
  geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);

  const weave = bakeWeave();
  weave.repeat.set(1 / (WEAVE_THREADS * PITCH), 1 / (WEAVE_THREADS * PITCH));
  const yarn = bakeYarn();
  const embCanvas = document.createElement('canvas');
  embCanvas.width = embCanvas.height = EMB_PX;
  const embCtx = embCanvas.getContext('2d', { willReadFrequently: true });
  const emb = dataTexture(new Uint8Array(EMB_PX * EMB_PX * 4), EMB_PX);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  weave.anisotropy = emb.anisotropy = Math.min(16, maxAniso);

  const material = clothMaterial(weave, yarn, emb);
  const U = material.userData.uniforms;
  const napkin = new THREE.Mesh(geometry, material);
  napkin.castShadow = napkin.receiveShadow = true;
  napkin.frustumCulled = false;
  const group = new THREE.Group();
  group.add(napkin);
  scene.add(group);

  // ----- folding -----
  const fold = { phi1: -1, phi2: -1, k1: 0, k2: 0, wave: -1, t: 0, r1: R1, r2: R2 };
  let minZ = 0;
  function deform(phi1, phi2, { k1 = 0, k2 = 0, wave = 0, time = 0, r1 = R1, r2 = R2 } = {}) {
    const arr = pos.array;
    let lowest = 0;
    const lim1 = Math.max(0, Math.min(1, Math.sin(phi1) * 2));
    const lim2 = Math.max(0, Math.min(1, Math.sin(phi2) * 2));
    const kk1 = k1 * lim1;
    const kk2 = k2 * lim2;
    for (let i = 0, n = pos.count; i < n; i++) {
      const u = rest[i * 2];
      const v = rest[i * 2 + 1];
      let x = u;
      let y = v;
      // An opened napkin is never perfectly flat: a slow, shallow swell.
      // Cloth is never perfectly flat: a faint, fixed unevenness, and a slow swell once it is open.
      let z = 0.0019 * (Math.sin(u * 23 + 1) * Math.sin(v * 19 + 2) + 0.5 * Math.sin((u - v) * 31));
      if (wave) z += wave * 0.0035 * (Math.sin(u * 9 + time * 0.6) * Math.sin(v * 7.5 - time * 0.45) + 0.6 * Math.sin((u + v) * 5 + time * 0.3));
      if (v > FOLD_V && phi1 > 0) {
        bend(v - FOLD_V, z, phi1, r1, kk1);
        y = FOLD_V + bent[0];
        z = bent[1];
      }
      if (x < FOLD_U && phi2 > 0) {
        bend(FOLD_U - x, z, phi2, r2, kk2);
        x = FOLD_U - bent[0];
        z = bent[1];
      }
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
      if (z < lowest) lowest = z;
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    minZ = lowest;
  }

  /** `open` runs 0 (folded in quarters) → 0.5 (one fold open) → 1 (flat). */
  let lastOpen = null;
  let vel1 = 0;
  let vel2 = 0;
  function setOpen(open, time, dt) {
    const phi2 = Math.PI * (1 - smooth(0, 0.5, open));
    const phi1 = Math.PI * (1 - smooth(0.5, 1, open));
    const step = Math.max(dt, 1 / 240);
    const v1 = lastOpen === null ? 0 : (phi1 - fold.phi1) / step;
    const v2 = lastOpen === null ? 0 : (phi2 - fold.phi2) / step;
    const ease = 1 - Math.exp(-step * 9);
    vel1 += (v1 - vel1) * ease;
    vel2 += (v2 - vel2) * ease;
    // The free edge trails the hinge: curvature proportional to how fast the flap swings.
    const k1 = THREE.MathUtils.clamp(-vel1 * 0.55, -2.6, 2.6);
    const k2 = THREE.MathUtils.clamp(-vel2 * 0.55, -2.6, 2.6);
    const wave = smooth(0.8, 1, open);
    const still = lastOpen === open && Math.abs(k1 - fold.k1) < 0.01 && Math.abs(k2 - fold.k2) < 0.01 && wave === 0 && fold.wave === 0;
    lastOpen = open;
    if (still) return;
    Object.assign(fold, { phi1, phi2, k1, k2, wave });
    deform(phi1, phi2, { k1, k2, wave, time });
    U.uCrease.value = smooth(0.25, 1, open) * 0.9;
  }

  // ----- design -----
  const design = { letters: '', style: '', frame: '' };
  function setDesign({ letters, style, frame, thread, linen, edge, place }) {
    if (thread) U.uThread.value.set(thread);
    if (place) U.uEmbRect.value.set(place.x, place.y, MONO.size, place.angle);
    if (linen) material.color.set(linen);
    if (edge !== undefined) U.uEdge.value = edge;
    if (letters === undefined) letters = design.letters;
    if (style === undefined) style = design.style;
    if (frame === undefined) frame = design.frame;
    if (letters !== design.letters || style !== design.style || frame !== design.frame) {
      Object.assign(design, { letters, style, frame });
      rebake();
    }
  }
  function rebake() {
    drawMonogram(embCtx, design);
    emb.image.data.set(bakeStitches(embCtx));
    emb.needsUpdate = true;
  }

  // ----- placing -----
  const view = { w: 1, h: 1 };
  function resize(w, h, dpr) {
    view.w = w;
    view.h = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  /** How far away something `w` × `h` metres must be to fill the given fractions of the view. */
  function fit(w, h, fracW, fracH, aspect = camera.aspect) {
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    return Math.max(w / (fracW * vh * aspect), h / (fracH * vh));
  }
  const euler = new THREE.Euler();
  const tmp = new THREE.Vector3();
  const ray = new THREE.Vector3();
  /**
   * Put the napkin so that `target` (a point on it, in its own metres) appears at `anchor` (-1…1
   * across and up the view) at distance `dist`, turned by `rot`.
   */
  function place(obj, { target, dist, anchor, rot }) {
    euler.set(rot[0], rot[1], rot[2]);
    obj.quaternion.setFromEuler(euler);
    const vh = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    ray.set(anchor[0] * vh * camera.aspect * dist, anchor[1] * vh * dist, -dist);
    tmp.set(target[0], target[1], target[2] ?? 0).applyQuaternion(obj.quaternion);
    obj.position.copy(ray).sub(tmp);
  }
  function settleLight() {
    tmp.set(0, 0, 0);
    group.localToWorld(tmp.set(fold.phi2 > 2 ? QUARTER.x : 0, fold.phi1 > 2 ? QUARTER.y : 0, 0));
    key.target.position.copy(tmp);
    key.position.copy(tmp).addScaledVector(KEY_DIR, 1.2);
  }
  function setPose(pose) {
    place(group, pose);
    settleLight();
  }
  function render() {
    renderer.render(scene, camera);
  }

  return { renderer, scene, camera, group, napkin, material, setOpen, setDesign, rebake, setPose, fit, resize, render };
}
