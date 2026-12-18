import { appendFile, mkdir } from 'node:fs/promises';

export function log(req, res) {
    const start = Date.now();
    res.on('finish', async () => {
        const line = `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`;
        console.log(line);
        try {
            const dir = new URL('../logs/', import.meta.url);
            await mkdir(dir, { recursive: true });
            await appendFile(new URL('requests.log', dir), line + '\n');
        } catch (error) {
            console.error(error);
        }
    });
}
