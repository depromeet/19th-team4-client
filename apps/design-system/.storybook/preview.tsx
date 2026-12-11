import type { Preview } from '@storybook/react-vite';

import 'pretendard/dist/web/variable/pretendardvariable.css';
import './preview.css';

const preview: Preview = {
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div lang="ko" className="bg-background-normal text-label-strong min-h-screen p-6 font-sans">
        <Story />
      </div>
    ),
  ],
};

export default preview;
