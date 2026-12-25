/**
 * 온보딩 배경 그레인 셰이더 (WebGL1). 디자인 핸드오프 `grain-background.js` 를 옮긴 것이다.
 * 셰이더와 PARAMS 는 디자인 확정값이라 바꾸지 않는다.
 */

export type GrainStage = 1 | 2 | 3 | 4;

const PARAMS = {
  // 컬러 (Aqua)
  c0: '#ffffff', // 배경
  c1: '#6f8fe0',
  c2: '#3f9ff0',
  c3: '#5fe0cf',
  cL: '#e8f7ff', // 하이라이트
  bgTint: 1, // 배경 그라데이션 섞임
  // 그레인
  grain: 0,
  grainSize: 0.5, // CSS px
  scatter: 40, // 색 경계를 흩뿌리는 정도 (CSS px)
  // 형태
  blobSize: 0.3,
  formX: 0,
  formY: 0.07,
  irregular: 2,
  softness: 1,
  rim: 1.5,
  // 모션
  distort: 1.5,
  gradSpeed: 3,
  flowSpeed: 1.4,
  transDur: 1.8, // 단계 전환 시간 (초)
  introDelay: 0.25, // 진입 모션 대기 (초)
  introDur: 1.55, // 진입 모션 시간 (초)
  introRim: 0.65,
  // 빛
  edgeGlow: 2,
  edgeWidth: 0.5,
  bottomLight: 0.78,
  // 렌더 해상도 상한
  maxDpr: 2,
} as const;

/**
 * 사주를 읽는 동안(로딩)의 덩어리. 셰이더 값은 그대로 두고 크기와 자리만 옮긴다.
 * 크기는 80%, 자리는 글자 아래 (Figma 10: 배경을 874px 중 250px 내린 만큼. 셰이더의 y 는 위가 +)
 */
const LOADING_FORM = { scale: 0.8, offsetY: -250 / 874 } as const;

const VERT = `attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `precision highp float;

uniform vec2  uRes;          // drawing-buffer size (device px)
uniform float uDpr;
uniform float uFlowTime;     // accumulated time * flow speed
uniform float uGradTime;     // accumulated time * gradient speed
uniform float uGrainSeed;
uniform vec3  uC0, uC1, uC2, uC3, uCL;
uniform float uBgTint, uGrain, uGrainSize, uScatter;
uniform float uBlobSize, uIrregular, uSoftness, uRim;
uniform vec2  uFormOffset;   // move the forms (height-normalized units)
uniform float uDistort, uEdgeGlow, uEdgeWidth, uBottomLight;
uniform float uIntro;        // 0 -> 1 entry expansion
uniform float uIntroRim;     // intro edge feather 0..1
uniform float uStage;        // 0..3 continuous (1구간 -> 4구간)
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

  float s1 = smoothstep(0.0, 1.0, uStage);
  float s2 = smoothstep(1.0, 2.0, uStage);
  float s3 = smoothstep(2.0, 3.0, uStage);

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
  bg = mix(bg, uC0, 0.2 * s2);                 // calm the background once forms appear

  // ---------- ambient light: bottom + light travelling along the edges ----------
  float bottom = smoothstep(0.55, -0.55, p.y) * (0.75 + 0.25 * snoise(vec3(p.x * 0.8, 3.0, tf * 0.05)));
  float sd = sdRoundBox(p, halfSize, 0.08);
  float edgeBand = exp(-max(-sd, 0.0) / max(uEdgeWidth, 1e-3));
  float ang = atan(p.y, p.x / aspect);
  float g1 = pow(0.5 + 0.5 * cos(ang - tf * 0.110), 5.0);
  float g2 = pow(0.5 + 0.5 * cos(ang + tf * 0.0713 + 2.1), 7.0);
  float gN = 0.5 + 0.5 * snoise(vec3(cos(ang) * 1.3, sin(ang) * 1.3, tf * 0.07));
  float edge = edgeBand * ((g1 * 0.9 + g2 * 0.7) * (0.55 + 0.45 * gN) + 0.12);

  float settled = smoothstep(0.55, 1.0, uIntro);
  vec3 lightCol = mix(uC3, uCL, 0.5);
  bg += lightCol * (edge * uEdgeGlow * 0.28 + bottom * uBottomLight * 0.14) * settled;

  // ---------- intro: color blooms out from the center ----------
  float e = 1.0 - pow(1.0 - uIntro, 3.0);
  // no outline: color spreads from the center with a wide edge dissolved by the grain scatter
  vec2 halfIntro = halfSize * (0.02 + 1.25 * e);
  float sdI = mix(length(p) - halfIntro.y * 0.9,
                  sdRoundBox(p, halfIntro, mix(0.4, 0.15, e)), smoothstep(0.15, 0.8, e));
  float feather = mix(0.04, 0.4, uIntroRim) * mix(0.6, 1.0, e);
  float reveal = 1.0 - smoothstep(-feather, feather * 0.3, sdI);
  reveal = max(reveal, smoothstep(0.85, 1.0, uIntro));     // clean finish
  float bloom = exp(-dot(p, p) / (0.01 + 0.25 * e * e)) * (1.0 - e);
  vec3 pre = uC0;                              // before the color arrives: pure background color
  vec3 col = mix(pre, bg, reveal) + (mix(bg, lightCol, 0.5) - bg) * bloom * 0.5;

  // ---------- pebble forms ----------
  // 2구간: diffuse color masses / 3구간: separate pebbles / 4구간: they merge into one large form
  float d = 1e3;
  vec2 cen = vec2(0.0);
  float wsum = 0.0;
  vec3 colSum = vec3(0.0); float colW = 0.0;
  float mergeK = mix(0.05, 0.30, s3);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float a = fi * 2.094 + tf * 0.04 + 0.6 * snoise(vec3(fi * 3.1, 1.7, tf * 0.03));
    float spread = mix(0.40, 0.30, s2) * (1.0 - 0.9 * s3);
    vec2 c = spread * vec2(cos(a) * min(aspect, 1.6) * 0.75, sin(a) * 0.8)
           + 0.05 * vec2(snoise(vec3(fi, 5.0, tf * 0.04)), snoise(vec3(fi, 9.0, tf * 0.04)))
           + uFormOffset;
    float R = uBlobSize * mix(0.13, 0.17, s2) * mix(1.0, 1.55, s3) * s1;
    R *= 1.0 + 0.04 * sin(tf * 0.4 + fi * 2.0);
    vec2 v = rot2(fi * 1.3 + tf * 0.03 * (fi - 1.0)) * (p - c);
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

  float ew = mix(0.28, 0.004 + uSoftness * 0.07, s2);     // edge width: very soft -> defined
  float mask = (1.0 - smoothstep(-ew, ew, d)) * s1;
  float Rm = uBlobSize * 0.2 * mix(1.0, 1.55, s3);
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
  float rim = exp(-abs(d) / rimW) * smoothstep(-0.2, 0.9, dot(dir, -ld)) * uRim * (0.3 * s2 + 0.7 * s3) * s1;
  vec3 rimCol = mix(uC2, uC1, 0.5);

  // halo around the form
  float halo = exp(-max(d, 0.0) / 0.12) * 0.22 * s1 * (1.0 - mask);
  col = mix(col, mix(col, inner, 0.5), halo * reveal);
  col = mix(col, inner, mask * reveal);
  col = mix(col, rimCol * 1.08, clamp(rim, 0.0, 1.0) * 0.7 * reveal);

  // transition wave: a wide, soft tint that travels outward (no outline)
  float waveR = (1.0 - pow(1.0 - tr, 2.0)) * (length(halfSize) + 0.35);
  float wave = exp(-pow((length(p) - waveR) / 0.24, 2.0)) * swell;
  col = mix(col, mix(col, lightCol, 0.4), wave * 0.55);

  // ---------- film grain (stronger in mid-tones) ----------
  float gr = hash12(gcell * 1.37 + uGrainSeed * 13.1) - 0.5;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float gw = 0.55 + 0.45 * (1.0 - abs(lum - 0.5) * 2.0);
  col += gr * uGrain * gw;
  col += (hash12(fc + 3.7) - 0.5) / 255.0;    // dither

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/** 화면을 덮는 동안 바뀌지 않는 uniform */
const STATIC_UNIFORMS: Record<string, number | readonly number[]> = {
  uC0: hexToRgb(PARAMS.c0),
  uC1: hexToRgb(PARAMS.c1),
  uC2: hexToRgb(PARAMS.c2),
  uC3: hexToRgb(PARAMS.c3),
  uCL: hexToRgb(PARAMS.cL),
  uBgTint: PARAMS.bgTint,
  uGrain: PARAMS.grain,
  uGrainSize: PARAMS.grainSize,
  uScatter: PARAMS.scatter,
  uIrregular: PARAMS.irregular,
  uSoftness: PARAMS.softness,
  uRim: PARAMS.rim,
  uDistort: PARAMS.distort,
  uEdgeGlow: PARAMS.edgeGlow,
  uEdgeWidth: PARAMS.edgeWidth,
  uBottomLight: PARAMS.bottomLight,
  uIntroRim: PARAMS.introRim,
};

function hexToRgb(hex: string): readonly number[] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** 진입 모션이 끝나기까지 걸리는 시간 (ms) */
export const INTRO_MS = (PARAMS.introDelay + PARAMS.introDur) * 1000;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/** 누르자마자 움직이되 튀지 않게 출발하고, 부드럽게 멈춘다 */
const ease = (t: number) => 0.5 * (t * t * (3 - 2 * t)) + 0.5 * (1 - Math.pow(1 - t, 3));

/** 이 시간(ms)을 넘는 프레임이 연달아 이어지면 기기가 감당하지 못하는 것으로 본다 */
const SLOW_FRAME_MS = 100;
const MAX_SLOW_FRAMES = 5;

type GrainBackgroundOptions = {
  stage: GrainStage;
  /** 로딩 화면이면 덩어리를 작게 글자 아래에 둔다 */
  loading: boolean;
  /** 색이 가운데에서 번져 나오는 진입 모션을 할지 */
  intro: boolean;
  /** false 면 진입·전환·루핑 모션 없이 정지 화면만 그린다 (동작 줄이기) */
  animate: boolean;
};

export class GrainBackground {
  /** WebGL 로 그릴 수 있는지. false 면 쓰는 쪽에서 CSS 그라데이션으로 대신한다 */
  supported = false;

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private buffer: WebGLBuffer | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};

  // 단계는 셰이더에 맞춰 0~3 으로 다룬다
  private stage: number;
  private from: number;
  private target: number;
  private tweenStart = -Infinity;
  // 로딩 자리로 옮긴 정도 (0 = 입력 화면, 1 = 로딩)
  private form: number;
  private formFrom: number;
  private formTarget: number;
  private formStart = -Infinity;
  private introStart: number;

  // 매번 다른 장면에서 시작한다
  private flowTime = Math.random() * 1000;
  private gradTime = Math.random() * 1000;
  private lastTime = performance.now();
  private raf = 0;
  private slowFrames = 0;
  private animate: boolean;

  private readonly resizeObserver: ResizeObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    { stage, loading, intro, animate }: GrainBackgroundOptions,
  ) {
    this.stage = this.from = this.target = stage - 1;
    this.form = this.formFrom = this.formTarget = loading ? 1 : 0;
    this.animate = animate;
    this.introStart = animate && intro ? performance.now() : -Infinity;

    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    // 크기를 바꾸면 캔버스가 지워지므로, 같은 프레임에 바로 다시 그려 깜빡이지 않게 한다
    this.resizeObserver = new ResizeObserver(() => this.draw(performance.now()));

    this.supported = this.init();
    if (this.supported) {
      this.resizeObserver.observe(canvas);
      this.draw(performance.now());
      this.start();
    }
  }

  /** 단계 전환. 전환 모션 뒤 그 단계의 루핑이 이어진다 */
  setStage(stage: GrainStage) {
    if (stage - 1 === this.target) return;
    this.target = stage - 1;
    this.from = this.stage;
    if (this.animate) this.tweenStart = performance.now();
    else this.draw(performance.now());
  }

  /** 로딩 자리로 옮기거나 되돌린다. 단계 전환과 같은 빠르기로 움직인다 */
  setLoading(loading: boolean) {
    const target = loading ? 1 : 0;
    if (target === this.formTarget) return;
    this.formTarget = target;
    this.formFrom = this.form;
    if (this.animate) this.formStart = performance.now();
    else this.draw(performance.now());
  }

  destroy() {
    this.stop();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.gl?.deleteProgram(this.program);
    this.gl?.deleteBuffer(this.buffer);
  }

  private handleVisibilityChange = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  private handleContextLost = (event: Event) => {
    event.preventDefault();
    this.stop();
  };

  private handleContextRestored = () => {
    if (!this.init()) return;
    this.draw(performance.now());
    this.start();
  };

  private start() {
    if (this.raf || !this.supported || !this.animate || document.hidden) return;
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private loop = (now: number) => {
    this.slowFrames = now - this.lastTime > SLOW_FRAME_MS ? this.slowFrames + 1 : 0;
    if (this.slowFrames >= MAX_SLOW_FRAMES) {
      this.freeze();
      return;
    }
    this.draw(now);
    this.raf = requestAnimationFrame(this.loop);
  };

  /** 모션을 끝난 상태로 두고 정지 화면만 남긴다. 이후 단계가 바뀔 때만 다시 그린다 */
  private freeze() {
    this.stop();
    this.animate = false;
    this.introStart = this.tweenStart = this.formStart = -Infinity;
    this.draw(performance.now());
  }

  private init(): boolean {
    const gl = this.canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
      // GPU 가속 없이 CPU 로 그리면 화면 전체가 느려지므로, 미지원으로 보고 CSS 로 대신한다
      failIfMajorPerformanceCaveat: true,
    });
    const program = gl?.createProgram();
    if (!gl || !program) return false;

    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return false;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader); // 프로그램을 지울 때 함께 지워진다
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);

    this.gl = gl;
    this.program = program;
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    this.uniforms = Object.fromEntries(
      [
        'uRes',
        'uDpr',
        'uFlowTime',
        'uGradTime',
        'uGrainSeed',
        'uIntro',
        'uStage',
        'uTrans',
        'uBlobSize',
        'uFormOffset',
      ].map((name) => [name, gl.getUniformLocation(program, name)]),
    );
    for (const [name, value] of Object.entries(STATIC_UNIFORMS)) {
      const location = gl.getUniformLocation(program, name);
      if (typeof value === 'number') gl.uniform1f(location, value);
      else gl.uniform3fv(location, value);
    }
    return true;
  }

  private draw(now: number) {
    const { gl, uniforms, canvas } = this;
    if (!gl) return;

    const dpr = Math.min(window.devicePixelRatio || 1, PARAMS.maxDpr);
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }

    if (this.animate) {
      const delta = Math.min(Math.max((now - this.lastTime) / 1000, 0), 0.1);
      this.lastTime = now;
      this.flowTime += delta * PARAMS.flowSpeed;
      this.gradTime += delta * PARAMS.gradSpeed;
    }
    const intro = clamp01(((now - this.introStart) / 1000 - PARAMS.introDelay) / PARAMS.introDur);
    const transition = clamp01((now - this.tweenStart) / (PARAMS.transDur * 1000));
    this.stage = this.from + (this.target - this.from) * ease(transition);

    const formMove = clamp01((now - this.formStart) / (PARAMS.transDur * 1000));
    this.form = this.formFrom + (this.formTarget - this.formFrom) * ease(formMove);

    gl.uniform1f(
      uniforms.uBlobSize ?? null,
      PARAMS.blobSize * (1 + (LOADING_FORM.scale - 1) * this.form),
    );
    gl.uniform2f(
      uniforms.uFormOffset ?? null,
      PARAMS.formX,
      PARAMS.formY + LOADING_FORM.offsetY * this.form,
    );
    gl.uniform2f(uniforms.uRes ?? null, width, height);
    gl.uniform1f(uniforms.uDpr ?? null, dpr);
    gl.uniform1f(uniforms.uFlowTime ?? null, this.flowTime);
    gl.uniform1f(uniforms.uGradTime ?? null, this.gradTime);
    // 그레인은 24fps 로 움직인다
    gl.uniform1f(
      uniforms.uGrainSeed ?? null,
      this.animate ? Math.floor((now / 1000) * 24) % 997 : 0,
    );
    gl.uniform1f(uniforms.uIntro ?? null, intro);
    gl.uniform1f(uniforms.uStage ?? null, this.stage);
    gl.uniform1f(uniforms.uTrans ?? null, transition);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
