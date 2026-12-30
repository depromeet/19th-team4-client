/** 디자인 프로토타입의 그레인 배경 셰이더. 색 덩어리 하나가 천천히 움직이고, 로딩 중에는 모양이 계속 바뀐다. */
const VERTEX = `attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `precision highp float;

uniform vec2  uRes;          // drawing-buffer size (device px)
uniform float uDpr;
uniform float uFlowTime;     // accumulated time * flow speed
uniform float uGradTime;     // accumulated time * gradient speed
uniform float uGrainSeed;
uniform vec3  uC0, uC1, uC2, uC3, uCL;
uniform float uBgTint, uGrainSize, uScatter;
uniform float uBlobSize, uIrregular, uSoftness, uRim;
uniform vec2  uFormOffset;   // move the forms (height-normalized units)
uniform float uDistort, uEdgeGlow, uEdgeWidth, uBottomLight;
uniform float uLoad;         // 0 -> 1 loading motion (stage 4 form keeps morphing)
uniform float uLoadTime;     // seconds since the loading motion started
uniform float uTrans;        // 0 -> 1 progress of the current stage transition (1 = looping)

// ---------- 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT) ----------
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float fbm(vec3 p){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){ s += a * snoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}

float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float sdRoundBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
mat2 rot2(float a){ return mat2(cos(a), -sin(a), sin(a), cos(a)); }

vec2 meshPoint(vec2 base, float seed, float t, float amp){
  return base + amp * vec2(snoise(vec3(seed, 0.0, t)), snoise(vec3(0.0, seed, t + 11.3)));
}

// pebble: circle with low-order harmonics (2nd = oval, 3rd = soft triangle) + noise
float sdPebble(vec2 v, float R, float seed, float t, float irr){
  float a = atan(v.y, v.x);
  float def = 0.10  * cos(2.0 * a + seed * 1.7 + t * 0.21)
            + 0.075 * cos(3.0 * a + seed * 2.9 - t * 0.17)
            + 0.045 * snoise(vec3(cos(a) * 1.2 + seed, sin(a) * 1.2, t * 0.35));
  return length(v) - R * (1.0 + irr * def);
}

// iridescent interior of one pebble: its own little mesh gradient in local coords
vec3 pebbleColor(vec2 q, float sN, float tf){
  q = rot2(tf * 0.05 + sN * 1.7) * q;
  q += 0.28 * vec2(snoise(vec3(q * 1.2, tf * 0.05 + sN * 5.0)),
                   snoise(vec3(q * 1.2 + 4.0, tf * 0.05 + sN * 5.0)));
  float pt = tf * 0.06;
  vec2 Q0 = 0.62 * vec2(cos(sN * 2.1 + pt),          sin(sN * 2.1 + pt));
  vec2 Q1 = 0.62 * vec2(cos(sN * 2.1 + 1.6 - pt),    sin(sN * 2.1 + 1.6 - pt));
  vec2 Q2 = 0.62 * vec2(cos(sN * 2.1 + 3.3 + pt*.7), sin(sN * 2.1 + 3.3 + pt*.7));
  vec2 Q3 = 0.55 * vec2(cos(sN * 2.1 + 4.8 - pt*.8), sin(sN * 2.1 + 4.8 - pt*.8));
  float kq = 2.6;
  float q0 = exp(-kq * dot(q-Q0, q-Q0));
  float q1 = exp(-kq * dot(q-Q1, q-Q1));
  float q2 = exp(-kq * dot(q-Q2, q-Q2));
  float q3 = exp(-kq * dot(q-Q3, q-Q3)) * 0.85;
  return (uC1*q0 + uC2*q1 + uC3*q2 + uCL*q3 + mix(uC1, uCL, 0.5)*0.03) / (q0+q1+q2+q3+0.03);
}

void main(){
  vec2 fc  = gl_FragCoord.xy;
  vec2 px  = fc / uDpr;                       // CSS px
  vec2 res = uRes / uDpr;
  float tg = uGradTime, tf = uFlowTime;

  // ---------- grain: per-cell random + stochastic scatter of the sampling point ----------
  vec2 gcell = floor(px / uGrainSize);
  vec2 h1 = hash22(gcell + uGrainSeed * 17.0);
  vec2 h2 = hash22(gcell.yx + 71.3 + uGrainSeed * 31.0);
  vec2 pj = px + (h1 + h2 - 1.0) * uScatter;  // triangular jitter -> sandy, diffused edges

  float aspect = res.x / res.y;
  vec2 p = (pj - 0.5 * res) / res.y;          // centered, height-normalized
  vec2 halfSize = vec2(0.5 * aspect, 0.5);

  // ---------- mesh gradient background ----------
  // transition motion: a swell that rises and settles while moving into a new stage
  float tr = clamp(uTrans, 0.0, 1.0);
  float swell = sin(3.14159 * pow(tr, 0.7));   // rises right away, settles smoothly
  vec2 wp = p + 0.36 * uDistort * (1.0 + 0.8 * swell) * vec2(snoise(vec3(p * 1.1, tg * 0.06)),
                                       snoise(vec3(p * 1.1 + 9.7, tg * 0.06)));
  float amp = 0.30;
  vec2 P0 = meshPoint(vec2( 0.35*aspect,  0.55), 1.7, tg*0.045, amp);
  vec2 P1 = meshPoint(vec2(-0.40*aspect,  0.35), 4.1, tg*0.040, amp);
  vec2 P2 = meshPoint(vec2(-0.45*aspect, -0.10), 7.3, tg*0.050, amp);
  vec2 P3 = meshPoint(vec2( 0.40*aspect, -0.30), 2.9, tg*0.037, amp);
  vec2 P4 = meshPoint(vec2(-0.05*aspect, -0.55), 5.5, tg*0.043, amp);
  vec2 P5 = meshPoint(vec2( 0.00,          0.20), 8.8, tg*0.052, amp);
  float k = 3.2;
  float w0 = exp(-k * dot(wp-P0, wp-P0)) * 1.2;
  float w1 = exp(-k * dot(wp-P1, wp-P1));
  float w2 = exp(-k * dot(wp-P2, wp-P2)) * 0.9;
  float w3 = exp(-k * dot(wp-P3, wp-P3)) * 0.85;
  float w4 = exp(-k * dot(wp-P4, wp-P4)) * 0.8;
  float w5 = exp(-k * dot(wp-P5, wp-P5));
  vec3 c4 = mix(uC2, uC3, 0.55);
  vec3 mesh = (uC0*w0 + uC1*w1 + uC2*w2 + uC3*w3 + c4*w4 + uC1*w5 + uC0*0.02)
            / (w0 + w1 + w2 + w3 + w4 + w5 + 0.02);
  mesh = mix(mesh, uC0, smoothstep(-0.15, 0.5, p.y) * 0.4);
  vec3 bg = mix(uC0, mesh, uBgTint);
  bg = mix(bg, uC0, 0.2);

  // ---------- ambient light: bottom + light travelling along the edges ----------
  float bottom = smoothstep(0.55, -0.55, p.y) * (0.75 + 0.25 * snoise(vec3(p.x * 0.8, 3.0, tf * 0.05)));
  float sd = sdRoundBox(p, halfSize, 0.08);
  float edgeBand = exp(-max(-sd, 0.0) / max(uEdgeWidth, 1e-3));
  float ang = atan(p.y, p.x / aspect);
  float g1 = pow(0.5 + 0.5 * cos(ang - tf * 0.110), 5.0);
  float g2 = pow(0.5 + 0.5 * cos(ang + tf * 0.0713 + 2.1), 7.0);
  float gN = 0.5 + 0.5 * snoise(vec3(cos(ang) * 1.3, sin(ang) * 1.3, tf * 0.07));
  float edge = edgeBand * ((g1 * 0.9 + g2 * 0.7) * (0.55 + 0.45 * gN) + 0.12);

  vec3 lightCol = mix(uC3, uCL, 0.5);
  bg += lightCol * (edge * uEdgeGlow * 0.28 + bottom * uBottomLight * 0.14);

  bg = mix(bg, uC0, 0.62 * uLoad);             // loading: whiter field so the masses read clearly

  vec3 col = bg;

  // ---------- pebble forms ----------
  float d = 1e3;
  vec2 cen = vec2(0.0);
  float wsum = 0.0;
  vec3 colSum = vec3(0.0); float colW = 0.0;
  float mergeK = 0.30;

  // loading: the stage-4 form stays one mass while its outline keeps morphing
  // (2nd harmonic = oval, 3rd = soft triangle, 4th = pebble; each on its own clock, so it never repeats)
  float lt = uLoadTime * 1.25;
  vec2 loadShift = uLoad * (vec2(0.0, -0.27) + 0.018 * vec2(sin(lt * 0.9), sin(lt * 1.3 + 0.8)));
  vec2 rel = p - uFormOffset - loadShift;
  float th = atan(rel.y, rel.x);
  float morph = 0.22 * sin(lt * 1.45)       * cos(2.0 * th) + 0.17 * sin(lt * 1.10 + 0.9) * sin(2.0 * th)
              + 0.13 * sin(lt * 1.80 + 2.0) * cos(3.0 * th) + 0.12 * sin(lt * 1.27 + 4.0) * sin(3.0 * th)
              + 0.05 * sin(lt * 2.10 + 1.0) * cos(4.0 * th + lt * 0.4);
  float mf = (1.0 + uLoad * morph) * mix(1.0, 0.8, uLoad);   // a little smaller so the outline stays on screen
  vec2 fp = uFormOffset + loadShift + rel / mf;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float a = fi * 2.094 + tf * 0.04 + 0.6 * snoise(vec3(fi * 3.1, 1.7, tf * 0.03));
    float spread = 0.03;
    vec2 c = spread * vec2(cos(a) * min(aspect, 1.6) * 0.75, sin(a) * 0.8)
           + 0.05 * vec2(snoise(vec3(fi, 5.0, tf * 0.04)), snoise(vec3(fi, 9.0, tf * 0.04)))
           + uFormOffset;
    float R = uBlobSize * 0.2635;
    R *= 1.0 + 0.04 * sin(tf * 0.4 + fi * 2.0);
    c += loadShift;
    vec2 v = rot2(fi * 1.3 + tf * 0.03 * (fi - 1.0)) * (fp - c);
    v.x /= 1.12;
    float di = sdPebble(v, R, fi * 3.7 + 1.0, tf * 0.5, uIrregular);
    float wi = exp(-max(di, 0.0) * 12.0);
    cen += c * wi; wsum += wi;
    // soft ownership: overlapping pebbles blend their colors instead of switching abruptly
    float cwi = exp(-clamp(di, -0.3, 0.6) * 14.0);
    colSum += pebbleColor(v / max(R, 0.03), fi, tf) * cwi; colW += cwi;
    d = (i == 0) ? di : smin(d, di, mergeK);
  }
  cen /= max(wsum, 1e-4);
  d *= mf;

  float ew = 0.004 + uSoftness * 0.07;
  float mask = 1.0 - smoothstep(-ew, ew, d);
  float Rm = uBlobSize * 0.31;
  float depth = clamp(-d / max(Rm, 1e-3), 0.0, 1.0);
  vec2 dir = normalize(p - cen + 1e-4);

  vec3 inner = colSum / max(colW, 1e-4);
  // soft volume: lit side glows, the far side deepens
  vec2 ld = vec2(cos(tf * 0.03 + 2.3), sin(tf * 0.03 + 2.3));
  float lit = dot(dir, ld);
  inner = mix(inner, uCL, smoothstep(0.0, 1.0, lit) * (1.0 - depth) * 0.35);
  inner *= 1.0 - 0.12 * smoothstep(0.2, 1.0, -lit) * (1.0 - depth);

  // thin rim line on the shadow side (like a lens edge)
  float rimW = 0.006 + ew * 0.5;
  float rim = exp(-abs(d) / rimW) * smoothstep(-0.2, 0.9, dot(dir, -ld)) * uRim;
  vec3 rimCol = mix(uC2, uC1, 0.5);

  // halo around the form
  float halo = exp(-max(d, 0.0) / 0.12) * 0.22 * (1.0 - mask);
  col = mix(col, mix(col, inner, 0.5), halo);
  col = mix(col, inner, mask);
  col = mix(col, rimCol * 1.08, clamp(rim, 0.0, 1.0) * 0.7);

  // transition wave: a wide, soft tint that travels outward (no outline)
  float waveR = (1.0 - pow(1.0 - tr, 2.0)) * (length(halfSize) + 0.35);
  float wave = exp(-pow((length(p) - waveR) / 0.24, 2.0)) * swell;
  col = mix(col, mix(col, lightCol, 0.4), wave * 0.55);

  col += (hash12(fc + 3.7) - 0.5) / 255.0;    // dither

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

type Rgb = readonly [number, number, number];

export type GrainParams = {
  /** 바탕, 색 덩어리 세 개, 하이라이트 */
  c0: Rgb;
  c1: Rgb;
  c2: Rgb;
  c3: Rgb;
  cL: Rgb;
  /** 색이 바탕에 섞이는 정도 */
  bgTint: number;
  /** 색 경계를 모래처럼 흩뿌리는 정도 (CSS px) */
  scatter: number;
  blobSize: number;
  /** 덩어리의 세로 자리 (화면 높이 비율, + 위쪽) */
  formY: number;
  irregular: number;
  softness: number;
  rim: number;
  distort: number;
  gradSpeed: number;
  flowSpeed: number;
  edgeGlow: number;
};

export type GrainScene = (now: number) => {
  params: GrainParams;
  /** 다크에서 색을 얼마나 밝게 둘지 (0–1) */
  level: number;
};

const EDGE_WIDTH = 0.5;
const BOTTOM_LIGHT = 0.78;
const GRAIN_SIZE = 0.5;
/** 물결이 한 번 퍼지는 시간 (초) */
const RIPPLE_S = 1.8;
const LOADING_FADE_S = RIPPLE_S * 0.8;
/** 천천히 움직이는 배경이라 초당 약 30번만 그린다. */
const FRAME_MS = 30;
const MAX_DPR = 1.25;
/** GPU 가 느려 이만큼 걸리는 프레임이 이어지면 해상도를 낮춰, 화면 전체가 버벅이지 않게 한다. */
const SLOW_FRAME_MS = 60;
const SLOW_FRAME_LIMIT = 4;
const MIN_SCALE = 0.25;

const UNIFORMS = [
  'uRes',
  'uDpr',
  'uFlowTime',
  'uGradTime',
  'uGrainSeed',
  'uC0',
  'uC1',
  'uC2',
  'uC3',
  'uCL',
  'uBgTint',
  'uGrainSize',
  'uScatter',
  'uBlobSize',
  'uIrregular',
  'uSoftness',
  'uRim',
  'uFormOffset',
  'uDistort',
  'uEdgeGlow',
  'uEdgeWidth',
  'uBottomLight',
  'uTrans',
  'uLoad',
  'uLoadTime',
] as const;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export class GrainBackground {
  /** 매 프레임 그릴 색과 밝기 */
  scene: GrainScene;
  dark = false;
  /** 켜져 있는 동안 덩어리가 계속 모양을 바꾼다. */
  loading = false;

  private gl: WebGLRenderingContext | null = null;
  private uniforms = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  private readonly observer: ResizeObserver;
  private frame = 0;
  private last = 0;
  private drawnAt = 0;
  private scale = 1;
  private slowFrames = 0;
  private rippleAt = -Infinity;
  // 매번 다른 장면에서 시작한다.
  private flowTime = Math.random() * 1000;
  private gradTime = Math.random() * 1000;
  private loadProgress = 0;
  private loadTime = 0;
  private darkness?: number;
  private level?: number;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    scene: GrainScene,
    /** 동작 줄이기: 색만 바꾸고 움직이지 않는다. */
    private readonly still: boolean,
  ) {
    this.scene = scene;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.start();
  }

  /** 넓고 부드러운 물결을 한 번 퍼뜨린다. */
  ripple() {
    if (!this.still) this.rippleAt = performance.now();
  }

  destroy() {
    this.pause();
    this.observer.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private readonly onLost = (event: Event) => {
    event.preventDefault();
    this.pause();
  };

  private readonly onRestored = () => this.start();

  private readonly onVisibility = () => {
    if (document.hidden) this.pause();
    else this.resume();
  };

  /** WebGL 을 쓸 수 없으면 아무것도 그리지 않고, 뒤의 기본 배경색이 보인다. */
  private start() {
    const gl = this.canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    for (const name of UNIFORMS) this.uniforms[name] = gl.getUniformLocation(program, name);
    this.gl = gl;
    this.resize();
    this.resume();
  }

  private pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private resume() {
    if (this.frame || !this.gl || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.draw);
  }

  private resize() {
    const dpr = this.dpr();
    const { width, height } = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
    // 크기가 바뀌면 캔버스가 비므로 다음 프레임에 바로 그린다.
    this.drawnAt = 0;
  }

  private dpr() {
    return Math.min(window.devicePixelRatio || 1, MAX_DPR) * this.scale;
  }

  private adjustScale(elapsed: number) {
    this.slowFrames = elapsed > SLOW_FRAME_MS ? this.slowFrames + 1 : 0;
    if (this.slowFrames < SLOW_FRAME_LIMIT || this.scale === MIN_SCALE) return;
    this.slowFrames = 0;
    this.scale = Math.max(this.scale / 2, MIN_SCALE);
    this.resize();
  }

  private readonly draw = (now: number) => {
    this.frame = requestAnimationFrame(this.draw);
    const { gl, uniforms: u } = this;
    if (!gl || now - this.drawnAt < FRAME_MS) return;
    this.drawnAt = now;
    this.adjustScale(now - this.last);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;

    const { params: p, level: targetLevel } = this.scene(now);
    if (!this.still) {
      this.flowTime += dt * p.flowSpeed;
      this.gradTime += dt * p.gradSpeed;
    }

    const targetDarkness = this.dark ? 1 : 0;
    this.darkness ??= targetDarkness;
    this.darkness += (targetDarkness - this.darkness) * Math.min(1, dt * 7);
    this.level ??= targetLevel;
    this.level += (targetLevel - this.level) * (this.still ? 1 : Math.min(1, dt * 3.5));
    const { darkness, level } = this;
    // 다크: 바탕은 검정으로, 색은 조금 진하게 한 뒤 어둡게 누른다.
    const tone = (color: Rgb): Rgb => {
      const mean = (color[0] + color[1] + color[2]) / 3;
      const press = (value: number) =>
        value + (clamp01(mean + (value - mean) * 2.4) * level - value) * darkness;
      return [press(color[0]), press(color[1]), press(color[2])];
    };

    const active = this.loading && !this.still;
    this.loadProgress = clamp01(this.loadProgress + (active ? dt : -dt) / LOADING_FADE_S);
    // 로딩을 시작할 때는 모양이 서서히 자라지 않고 바로 보인다.
    if (active && !this.loadTime) this.loadProgress = 1;
    this.loadTime = this.loadProgress ? this.loadTime + (dt * p.flowSpeed) / 1.4 : 0;
    const load = this.loadProgress * this.loadProgress * (3 - 2 * this.loadProgress);

    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uDpr, this.dpr());
    gl.uniform1f(u.uFlowTime, this.flowTime);
    gl.uniform1f(u.uGradTime, this.gradTime);
    gl.uniform1f(u.uGrainSeed, this.still ? 0 : Math.floor((now / 1000) * 24) % 997);
    gl.uniform3f(
      u.uC0,
      p.c0[0] * (1 - darkness),
      p.c0[1] * (1 - darkness),
      p.c0[2] * (1 - darkness),
    );
    gl.uniform3f(u.uC1, ...tone(p.c1));
    gl.uniform3f(u.uC2, ...tone(p.c2));
    gl.uniform3f(u.uC3, ...tone(p.c3));
    gl.uniform3f(u.uCL, ...tone(p.cL));
    gl.uniform1f(u.uBgTint, p.bgTint);
    gl.uniform1f(u.uGrainSize, GRAIN_SIZE);
    gl.uniform1f(u.uScatter, p.scatter);
    gl.uniform1f(u.uBlobSize, p.blobSize);
    gl.uniform1f(u.uIrregular, p.irregular);
    gl.uniform1f(u.uSoftness, p.softness);
    gl.uniform1f(u.uRim, p.rim);
    gl.uniform2f(u.uFormOffset, 0, p.formY);
    gl.uniform1f(u.uDistort, p.distort);
    gl.uniform1f(u.uEdgeGlow, p.edgeGlow * (1 - 0.75 * darkness));
    gl.uniform1f(u.uEdgeWidth, EDGE_WIDTH);
    gl.uniform1f(u.uBottomLight, BOTTOM_LIGHT * (1 - 0.8 * darkness));
    gl.uniform1f(u.uTrans, clamp01((now - this.rippleAt) / 1000 / RIPPLE_S));
    gl.uniform1f(u.uLoad, load);
    gl.uniform1f(u.uLoadTime, this.loadTime);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
