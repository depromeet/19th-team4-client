import type { ReactNode } from 'react';

const LABEL_CLASS = 'text-body-md font-semibold text-label-assistive';

type FieldLabelProps = {
  children: ReactNode;
  /** 연결할 입력 요소 id. 없으면 id 로 그룹(radiogroup 등)의 이름표로 쓴다 */
  htmlFor?: string;
  id?: string;
};

/** 입력 항목 위 라벨 (Figma Body-md-strong · label/assistive) */
export function FieldLabel({ children, htmlFor, id }: FieldLabelProps) {
  if (htmlFor) {
    return (
      <label htmlFor={htmlFor} className={LABEL_CLASS}>
        {children}
      </label>
    );
  }
  return (
    <p id={id} className={LABEL_CLASS}>
      {children}
    </p>
  );
}
