import { CARD_INDEX, type CardKey } from './cards';

/** 뒤에 그리는 돌부터 앞에 그리는 돌 순서 */
export const STONE_KEYS = [
  'pastYear',
  'targetStem',
  'targetBranch',
  'mine',
  'needed',
  'neededNext',
] as const;
export type StoneKey = (typeof STONE_KEYS)[number];
type GuestKey = Exclude<StoneKey, 'mine'>;

/** Figma 「크기와 자리」의 너비 (402×874 기준) */
const WIDTH: Record<StoneKey, number> = {
  mine: 128,
  pastYear: 140,
  targetStem: 104,
  targetBranch: 106,
  needed: 116,
  neededNext: 96,
};
/** 높이가 너비의 이만큼을 넘으면 높이를 맞추고 너비를 줄인다. */
const MAX_RATIO = 0.86;
/** 위에 얹힌 돌이 아래 돌과 겹치는 높이 */
const OVERLAP = 8;

/** 돌이 머무는 첫 화면과 마지막 화면 */
const STAY: Record<GuestKey, readonly [CardKey, CardKey]> = {
  pastYear: ['pastEnergy', 'pastEnergy'],
  targetStem: ['targetEnergy', 'impression'],
  targetBranch: ['targetEnergy', 'impression'],
  needed: ['neededEnergy', 'wish'],
  neededNext: ['remedy', 'wish'],
};
const GUESTS = Object.keys(STAY) as GuestKey[];

const STEP_S = 1 / 240;
const GRAVITY = 1_500;
const DROP_GRAVITY = 2_400;
const FLY_ACCELERATION = 900;
const ROLL_ACCELERATION = 620;
const DEGREES = 180 / Math.PI;

type Phase = 'away' | 'resting' | 'falling' | 'leaving';

/** x 는 화면 가운데에서 옆으로, bottom 은 바닥에서 돌 밑면까지의 높이 */
type Body = {
  phase: Phase;
  width: number;
  ratio: number;
  x: number;
  bottom: number;
  rotation: number;
  vx: number;
  vBottom: number;
  vWidth: number;
  touched: boolean;
  leftFrom: { x: number; rotation: number };
};

export type StoneFrame = {
  visible: boolean;
  /** 돌 밑면 가운데의 화면 좌표 */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  /** 바닥에 닿은 돌에만 그림자가 있다. */
  shadow: number;
  shadowY: number;
  shadowWidth: number;
  scale: number;
};

type Layout = {
  width: number;
  height: number;
  /** 결과 화면 바깥까지 포함한 창 너비 */
  windowWidth: number;
  /** 화면 아래에서 바닥까지 */
  ground: number;
  scale: number;
  /** 마지막 화면에서 돌탑이 서는 상자 */
  tower: { bottom: number; height: number };
};

const EMPTY_LAYOUT: Layout = {
  width: 402,
  height: 874,
  windowWidth: 402,
  ground: 88,
  scale: 1,
  tower: { bottom: 483, height: 236 },
};

/**
 * 결과 화면 아래에 놓이는 돌들. 화면이 바뀌어도 이어지고 찌그러지지 않는다.
 * 프레임이 흔들려도 끊기지 않도록 1/240초로 잘게 나눠 계산한다.
 */
export class StoneWorld {
  private layout = EMPTY_LAYOUT;
  private readonly bodies: Record<StoneKey, Body>;
  private time = 0;
  private rest = 0;
  private queue: { at: number; run: () => void }[] = [];
  private card: CardKey = 'overview';
  private remedyPicked = false;

  constructor(
    ratios: Record<StoneKey, number>,
    /** 동작 줄이기: 움직이지 않고 바로 자리에 놓인다. */
    private readonly still: boolean,
  ) {
    this.bodies = Object.fromEntries(
      STONE_KEYS.map((key) => {
        const ratio = ratios[key];
        return [
          key,
          {
            phase: key === 'mine' ? 'resting' : 'away',
            width: this.restWidth(key, ratio),
            ratio,
            x: 0,
            bottom: 0,
            rotation: 0,
            vx: 0,
            vBottom: 0,
            vWidth: 0,
            touched: false,
            leftFrom: { x: 0, rotation: 0 },
          } satisfies Body,
        ];
      }),
    ) as Record<StoneKey, Body>;
  }

  setLayout(layout: Layout) {
    this.layout = layout;
  }

  /** 11-1 에서 보이던 자리와 크기에서 바닥으로 떨어진다. (화면 좌표) */
  dropMine(from: { centerX: number; centerY: number; width: number }) {
    if (this.still) return;
    const { mine } = this.bodies;
    const { scale, ground, height, width } = this.layout;
    mine.x = (from.centerX - width / 2) / scale;
    mine.width = from.width / scale;
    mine.bottom = Math.max(
      0,
      (height - ground - from.centerY) / scale - (mine.width * mine.ratio) / 2,
    );
  }

  /** 화면이 바뀌면 그 화면에 머무는 돌만 들어오고 나머지는 나간다. */
  enter(card: CardKey) {
    if (card !== 'remedy') this.remedyPicked = false;
    this.card = card;
    this.queue = [];
    const index = CARD_INDEX[card];
    for (const key of GUESTS) {
      const [first, last] = STAY[key];
      if (index < CARD_INDEX[first] || index > CARD_INDEX[last]) {
        this.leave(key);
        continue;
      }
      // 두 번째 필요한 기운은 개운법이 정해진 뒤에 얹힌다.
      if (key === 'neededNext' && card === 'remedy' && this.bodies[key].phase === 'away') {
        if (this.still || this.remedyPicked) this.come(key);
        continue;
      }
      this.after(this.delay(key), () => this.come(key));
    }
  }

  /** 11-13 에서 개운법이 하나로 멈춘 순간 */
  pickRemedy() {
    this.remedyPicked = true;
    if (this.card === 'remedy') this.come('neededNext');
  }

  advance(seconds: number) {
    this.rest += seconds;
    while (this.rest >= STEP_S) {
      this.rest -= STEP_S;
      this.time += STEP_S * 1000;
      const due = this.queue.filter(({ at }) => at <= this.time);
      if (due.length) {
        this.queue = this.queue.filter(({ at }) => at > this.time);
        for (const { run } of due) run();
      }
      this.step(STEP_S);
    }
  }

  /** position 은 지금 보고 있는 자리. 마지막 화면으로 갈수록 돌탑 상자로 다가간다. */
  frame(key: StoneKey, position: number): StoneFrame {
    const body = this.bodies[key];
    const { scale, floor } = this.camera(position);
    const x = this.layout.width / 2 + body.x * scale;
    const width = body.width * scale;
    return {
      visible: body.phase !== 'away',
      x,
      y: floor - body.bottom * scale,
      width,
      height: width * body.ratio,
      rotation: body.rotation,
      shadow: Math.max(0, 1 - body.bottom / 90),
      shadowY: floor - scale,
      shadowWidth: width * (1 - body.bottom / 300),
      scale,
    };
  }

  private restWidth(key: StoneKey, ratio: number) {
    return ratio > MAX_RATIO ? (WIDTH[key] * MAX_RATIO) / ratio : WIDTH[key];
  }

  private heightOf(key: StoneKey) {
    const { ratio } = this.bodies[key];
    return this.restWidth(key, ratio) * ratio;
  }

  private camera(position: number) {
    const { height, ground, scale, tower } = this.layout;
    const last = CARD_INDEX.wish;
    const t = Math.min(Math.max(position - (last - 1), 0), 1);
    const stack =
      this.heightOf('mine') * 0.93 + this.heightOf('needed') * 0.9 + this.heightOf('neededNext');
    const towerScale = (tower.height - 10) / stack;
    const floor = height - ground;
    return {
      scale: scale + (towerScale - scale) * t,
      floor: floor + (tower.bottom - 8 - floor) * t,
    };
  }

  private delay(key: GuestKey) {
    const arriving = this.card === 'targetEnergy';
    switch (key) {
      case 'pastYear':
        return 600;
      case 'targetStem':
        return arriving ? 420 : 120;
      case 'targetBranch':
        return arriving ? 620 : 200;
      case 'needed':
        return this.card === 'neededEnergy' ? 700 : 60;
      case 'neededNext':
        return this.bodies.needed.phase === 'resting' ? 120 : 700;
    }
  }

  private after(delay: number, run: () => void) {
    if (this.still) run();
    else this.queue.push({ at: this.time + delay, run });
  }

  /** 옆에서 굴러오는 돌이 완전히 보이지 않는 거리 */
  private side() {
    return this.layout.windowWidth / 2 / this.layout.scale + 90;
  }

  private restingPlace(key: GuestKey): { x: number; bottom: number } {
    const { mine, needed } = this.bodies;
    switch (key) {
      case 'targetStem':
        return { x: -(mine.width / 2 + 48), bottom: 0 };
      case 'targetBranch':
        return { x: mine.width / 2 + 50, bottom: 0 };
      case 'neededNext':
        return { x: 0, bottom: needed.bottom + this.heightOf('needed') - OVERLAP };
      default:
        return { x: 0, bottom: mine.bottom + this.heightOf('mine') - OVERLAP };
    }
  }

  private come(key: GuestKey) {
    const body = this.bodies[key];
    if (body.phase === 'resting' || body.phase === 'falling') return;
    const place = this.restingPlace(key);
    Object.assign(body, {
      ...place,
      phase: 'resting',
      rotation: 0,
      vx: 0,
      vBottom: 0,
      touched: false,
    } satisfies Partial<Body>);
    if (this.still) return;
    if (key === 'targetStem' || key === 'targetBranch') {
      body.x = (key === 'targetStem' ? -1 : 1) * this.side();
      body.rotation = rolled(body, place.x, 0);
    } else {
      const { height, ground, scale } = this.layout;
      body.bottom = (height - ground) / scale + 60;
      body.phase = 'falling';
    }
  }

  private leave(key: GuestKey) {
    const body = this.bodies[key];
    if (body.phase === 'away' || body.phase === 'leaving') return;
    body.phase = this.still ? 'away' : 'leaving';
    body.leftFrom = { x: body.x, rotation: body.rotation };
  }

  private step(h: number) {
    const { mine } = this.bodies;
    const mineWidth = this.restWidth('mine', mine.ratio);
    if (this.still) {
      mine.x = 0;
      mine.width = mineWidth;
      mine.bottom = 0;
    } else {
      const bump = mine.vx + (-mine.x * 95 - mine.vx * 15) * h;
      mine.vx = bump;
      mine.x += bump * h;
      mine.vWidth += ((mineWidth - mine.width) * 70 - mine.vWidth * 16) * h;
      mine.width += mine.vWidth * h;
      if (mine.bottom > 0) {
        mine.vBottom -= 700 * h;
        mine.bottom = Math.max(0, mine.bottom + mine.vBottom * h);
        if (!mine.bottom) mine.vBottom = 0;
      }
      mine.rotation = (mine.x / (mine.width * 0.42)) * DEGREES;
    }
    for (const key of GUESTS) this.stepGuest(key, h);
  }

  private stepGuest(key: GuestKey, h: number) {
    const body = this.bodies[key];
    if (body.phase === 'away') return;
    if (body.phase === 'leaving') return this.stepLeaving(key, body, h);

    const { mine } = this.bodies;
    const place = this.restingPlace(key);
    if (this.still) {
      Object.assign(body, place);
    } else if (body.phase === 'falling') {
      body.vBottom -= DROP_GRAVITY * h;
      body.bottom += body.vBottom * h;
      if (body.bottom <= place.bottom) {
        body.phase = 'resting';
        body.bottom = place.bottom;
        body.vBottom = 0;
      }
    } else if (key === 'targetStem' || key === 'targetBranch') {
      body.vx += ((place.x - body.x) * 34 - body.vx * 10) * h;
      body.x += body.vx * h;
      body.rotation = rolled(body, place.x, 0);
      if (!body.touched && Math.abs(body.x - place.x) < 10) {
        // 옆에 닿으면 내 돌이 살짝 밀린다.
        body.touched = true;
        mine.vx += body.vx * 0.22;
      }
    } else {
      body.x += (place.x + mine.x * 0.8 - body.x) * Math.min(1, h * 14);
      body.vBottom += ((place.bottom - body.bottom) * 420 - body.vBottom * 24) * h;
      body.bottom += body.vBottom * h;
    }
  }

  private stepLeaving(key: GuestKey, body: Body, h: number) {
    if (key === 'needed' || key === 'neededNext') {
      body.vBottom += FLY_ACCELERATION * h;
      body.bottom += body.vBottom * h;
      if (body.bottom > this.layout.height / this.layout.scale + 80) body.phase = 'away';
      return;
    }
    const direction = key === 'targetStem' ? -1 : 1;
    body.vx += direction * ROLL_ACCELERATION * h;
    body.vx *= 1 - 0.6 * h;
    body.x += body.vx * h;
    // 얹혀 있던 돌은 내 돌을 벗어나면 바닥으로 떨어진다.
    if (body.bottom > 0 && Math.abs(body.x) > 26) {
      body.vBottom -= GRAVITY * h;
      body.bottom = Math.max(0, body.bottom + body.vBottom * h);
      if (!body.bottom) body.vBottom = 0;
    }
    body.rotation = rolled(body, body.leftFrom.x, body.leftFrom.rotation);
    if (Math.abs(body.x) > this.side() + 40) body.phase = 'away';
  }
}

/** 굴러간 거리만큼만 돈다. */
function rolled(body: Pick<Body, 'x' | 'width'>, fromX: number, fromRotation: number) {
  return fromRotation + ((body.x - fromX) / (body.width * 0.42)) * DEGREES;
}
