import path from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
const { semantic } = require('../../../frontend/constants/design-tokens.json');
const toKebab = (value) => value.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());

export const serveResetPasswordPage = async (req, res) => {
  const html = await readFile(path.join(__dirname, '../../public/reset-password.html'), 'utf8');
  const variables = Object.entries(semantic.light).map(([name, value]) => '--color-' + toKebab(name) + ': ' + value + ';').join('\n');
  res.type('html').send(html.replace('/* DESIGN_TOKENS */', variables));
};
