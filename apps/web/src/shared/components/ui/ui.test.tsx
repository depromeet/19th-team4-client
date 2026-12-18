import { fireEvent, render, screen } from '@testing-library/react';

import { SegmentedControl } from '@/shared/components/ui/segmented-control';
import { Switch } from '@/shared/components/ui/switch';
import { TextField } from '@/shared/components/ui/text-field';

describe('SegmentedControl', () => {
  it('선택된 항목을 표시하고 누르면 값을 알려준다', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="성별"
        options={[
          { value: 'female', label: '여자' },
          { value: 'male', label: '남자' },
        ]}
        value="female"
        onChange={onChange}
      />,
    );

    expect(screen.getByRole('radio', { name: '여자' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByRole('radio', { name: '남자' }));
    expect(onChange).toHaveBeenCalledWith('male');
  });
});

describe('Switch', () => {
  it('누르면 반대 상태를 알려준다', () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="알림" checked={false} onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole('switch', { name: '알림' }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});

describe('TextField', () => {
  it('값이 있을 때만 지우기 버튼을 보여준다', () => {
    const onClear = vi.fn();
    const { rerender } = render(<TextField value="" onChange={() => {}} onClear={onClear} />);
    expect(screen.queryByRole('button', { name: '입력 내용 지우기' })).not.toBeInTheDocument();

    rerender(<TextField value="김하늘" onChange={() => {}} onClear={onClear} />);
    screen.getByRole('textbox').focus();
    fireEvent.click(screen.getByRole('button', { name: '입력 내용 지우기' }));
    expect(onClear).toHaveBeenCalled();
  });
});
