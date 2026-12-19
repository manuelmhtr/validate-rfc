import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/index.js',
  output: [
    {
      file: 'dist/index.js',
      format: 'umd',
      name: 'validateRfc',
      sourcemap: true,
    },
    // Copy used by the demo page in docs/ (served with GitHub Pages).
    {
      file: 'docs/validate-rfc.js',
      format: 'umd',
      name: 'validateRfc',
    },
  ],
  plugins: [
    commonjs(),
    json(),
    babel({
      babelHelpers: 'bundled',
      presets: ['@babel/env'],
    }),
    terser(),
  ],
};
