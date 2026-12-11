import base from '@moun/eslint-config/base';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([globalIgnores(['src/**/__generated__/**']), ...base]);
