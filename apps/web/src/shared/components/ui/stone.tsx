const sizes = {
  foundation: { width: 212, height: 77 },
  mission: { width: 188, height: 142 },
};

export function Stone({ variant }: { variant: 'foundation' | 'mission' | 'empty' }) {
  return (
    <div
      aria-hidden
      className="grid w-55 max-w-full place-items-center"
      style={{ aspectRatio: variant === 'foundation' ? '220 / 78' : '220 / 142' }}
    >
      {variant === 'empty' ? (
        <div className="aspect-[170/96] w-[77%] rounded-[50%] border-[1.5px] border-dashed border-line-strong" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- Figma에서 내보낸 투명 그래픽
        <img
          src={`/images/stone/${variant}.png`}
          alt=""
          className="h-full max-h-full w-auto object-contain"
          {...sizes[variant]}
        />
      )}
    </div>
  );
}
