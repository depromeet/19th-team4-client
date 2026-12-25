type QuestionTitleProps = {
  children: string;
  description?: string;
};

/** 화면마다 하나씩 묻는 질문. 줄바꿈은 글자 그대로 보여준다 */
export function QuestionTitle({ children, description }: QuestionTitleProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-headline font-bold tracking-[-0.03em] whitespace-pre-line text-label-strong">
        {children}
      </h1>
      {description && (
        <p className="text-body-lg tracking-[-0.02em] text-label-alternative">{description}</p>
      )}
    </div>
  );
}
