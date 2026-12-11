import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.stories.tsx'],
  staticDirs: [{ from: '../../web/public/images', to: '/images' }],
  typescript: { reactDocgen: false },
};

export default config;
