import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pybeRoot = path.resolve(__dirname, '../../..');
const sharedLearningDir = path.join(pybeRoot, 'library', 'learning');
const sharedStoryElementsCss = path.join(pybeRoot, 'shared', 'story-elements.css');
const VIRTUAL_STORY_CSS_ID = '\0pybe-shared-story-elements';

const MIME_TYPES = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function pybeSharedRuntimePlugin() {
  const serveLearningAsset = (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    if (!pathname.startsWith('/learning/')) return next();
    const rel = pathname.slice('/learning/'.length);
    const target = path.resolve(sharedLearningDir, rel);
    if (!target.startsWith(sharedLearningDir + path.sep) || !fs.existsSync(target)) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    const ext = path.extname(target).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    return fs.createReadStream(target).pipe(res);
  };

  return {
    name: 'pybe-shared-runtime',
    enforce: 'pre',
    resolveId(source, importer) {
      if (
        importer &&
        importer.replaceAll('\\', '/').endsWith('/client/src/learning/AuthoredStory.jsx') &&
        source.endsWith('story-elements.css')
      ) {
        return VIRTUAL_STORY_CSS_ID;
      }
      return null;
    },
    load(id) {
      if (id === VIRTUAL_STORY_CSS_ID) {
        const css = fs.readFileSync(sharedStoryElementsCss, 'utf8');
        return `export default ${JSON.stringify(css)};`;
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use(serveLearningAsset);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveLearningAsset);
    },
    closeBundle() {
      const distLearning = path.join(__dirname, 'dist', 'learning');
      if (fs.existsSync(path.join(__dirname, 'dist')) && fs.existsSync(sharedLearningDir)) {
        fs.mkdirSync(distLearning, { recursive: true });
        for (const file of fs.readdirSync(sharedLearningDir)) {
          const src = path.join(sharedLearningDir, file);
          if (fs.statSync(src).isFile()) {
            fs.copyFileSync(src, path.join(distLearning, file));
          }
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [pybeSharedRuntimePlugin(), react(), tailwindcss()],
  resolve: {
    alias: {
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
  },
  server: {
    port: 5173,
    fs: {
      allow: [pybeRoot],
    },
  },
});
