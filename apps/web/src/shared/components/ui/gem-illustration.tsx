import { Gem } from './gem';
import { Sparkles } from './sparkles';

export function GemIllustration({ variant }: { variant: 'entry' | 'analysis' }) {
  const analysis = variant === 'analysis';
  return (
    <div
      aria-hidden
      className="relative grid w-full place-items-center overflow-clip"
      style={{ aspectRatio: analysis ? '402 / 280' : '402 / 218' }}
    >
      {analysis && <Sparkles />}
      <Gem
        width={analysis ? '57%' : '40%'}
        className={analysis ? undefined : 'opacity-45 blur-lg'}
      />
    </div>
  );
}
