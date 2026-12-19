import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = { title: 'Foundations/Tokens' } satisfies Meta;
export default meta;

const categories = [
  ['기본·앱블루', '#5cd7ff', '#aee9fe', '#0e657d', '#2e5a6a', '#1e2d35', '#ffa89f', '#674949'],
  ['연애', '#fc9cc2', '#ffc9dc', '#823f5b', '#664555', '#31262e', '#bda7fd', '#504969'],
  ['재물', '#edbe63', '#f6daa7', '#75550c', '#615134', '#2f2a23', '#fca772', '#664939'],
  ['직업', '#bda7fd', '#d9cffe', '#5b4986', '#504969', '#292735', '#5cd7ff', '#2e5a6a'],
  ['건강', '#6bdfb7', '#afeed5', '#0a6b51', '#335c51', '#1f2e2d', '#edbe63', '#615134'],
  ['인간관계', '#fca772', '#fecfb3', '#82471e', '#664939', '#312725', '#fc9cc2', '#664555'],
];
const categoryRoles = ['Primary', 'Light', 'Deep', 'Glow', 'Middle', 'Secondary', 'Secondary glow'];

function Swatch({ label, className }: { label: string; className: string }) {
  return (
    <li className="text-caption space-y-2">
      <div className={`rounded-12 border-line-strong h-14 border ${className}`} />
      <span>{label}</span>
    </li>
  );
}

export const Overview: StoryObj = {
  render: () => (
    <main className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="text-display">Moun Design System</h1>
        <p className="text-body-md text-label-alternative">웹과 앱에서 공유하는 디자인 토큰</p>
      </header>
      <section className="space-y-3" aria-labelledby="colors">
        <h2 id="colors" className="text-title-md">
          색상
        </h2>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          <Swatch label="Background" className="bg-background-normal" />
          <Swatch label="Card" className="bg-background-card" />
          <Swatch label="Raised" className="bg-background-raised" />
          <Swatch label="Button" className="bg-button-normal" />
          <Swatch label="Accent" className="bg-accent-normal" />
          <Swatch label="Negative" className="bg-status-negative" />
          <Swatch label="Positive" className="bg-status-positive" />
        </ul>
      </section>
      <section className="space-y-3" aria-labelledby="categories">
        <h2 id="categories" className="text-title-md">
          카테고리 색상
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map(([name, ...swatches]) => (
            <div key={name} className="text-caption space-y-1">
              <p>{name}</p>
              <div className="flex gap-1">
                {swatches.map((value, index) => (
                  <span
                    key={categoryRoles[index]}
                    title={categoryRoles[index] + ' ' + value}
                    className="border-line-strong h-6 flex-1 rounded-sm border"
                    style={{ backgroundColor: value }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-2" aria-labelledby="typography">
        <h2 id="typography" className="text-title-md">
          타이포그래피
        </h2>
        <p className="text-display">소원을 비는 밤</p>
        <p className="text-title-lg">오늘의 작은 마음을 담아요.</p>
        <p className="text-body-md text-label-normal">차곡차곡 쌓아가는 우리의 이야기</p>
      </section>
    </main>
  ),
};
