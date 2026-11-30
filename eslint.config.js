import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'android/**', 'ios/**', 'node_modules/**', '.specify/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Constituição, princípio III: regras de jogo ficam em src/core, sem Phaser/DOM/Capacitor.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['phaser', 'phaser/*'], message: 'src/core não pode importar Phaser.' },
            { group: ['@capacitor/*'], message: 'src/core não pode importar Capacitor.' },
            { group: ['**/game/**', '**/platform/**'], message: 'src/core não depende de game/ nem platform/.' },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'navigator'],
    },
  },
);
