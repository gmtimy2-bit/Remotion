// Drag-the-handles editor for the video's speed curves.
// Run `npm run curves` (or `npm.cmd run curves` in PowerShell) next to the
// Remotion Studio. It saves into src/curves.json and the Studio reloads.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {exec} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const FILE = path.join(root, 'src', 'curves.json');
const PAGE = path.join(root, 'scripts', 'curve-editor.html');
const PORT = Number(process.env.PORT || 3010);

const valid = (c) =>
	c && typeof c === 'object' &&
	Object.values(c).every((k) => ['x1', 'y1', 'x2', 'y2'].every((n) => typeof k[n] === 'number' && Number.isFinite(k[n])) && k.x1 >= 0 && k.x1 <= 1 && k.x2 >= 0 && k.x2 <= 1);

http
	.createServer((req, res) => {
		if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
			res.writeHead(200, {'content-type': 'text/html; charset=utf-8'});
			res.end(fs.readFileSync(PAGE));
			return;
		}
		if (req.method === 'GET' && req.url === '/curves') {
			res.writeHead(200, {'content-type': 'application/json'});
			res.end(fs.readFileSync(FILE));
			return;
		}
		if (req.method === 'POST' && req.url === '/curves') {
			let body = '';
			req.on('data', (d) => (body += d));
			req.on('end', () => {
				try {
					const c = JSON.parse(body);
					if (!valid(c)) throw new Error('bad curves');
					fs.writeFileSync(FILE, JSON.stringify(c, null, '\t') + '\n');
					res.writeHead(200);
					res.end('ok');
				} catch (e) {
					res.writeHead(400);
					res.end(String(e));
				}
			});
			return;
		}
		res.writeHead(404);
		res.end();
	})
	.listen(PORT, '127.0.0.1', () => {
		const url = `http://localhost:${PORT}`;
		console.log(`Curve editor: ${url}  (saves to src/curves.json)`);
		const open = process.platform === 'win32' ? `start "" ${url}` : process.platform === 'darwin' ? `open ${url}` : `xdg-open ${url}`;
		exec(open, () => {});
	});
