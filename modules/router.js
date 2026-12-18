import { readFile } from 'node:fs/promises';
import { getAll, getById, create } from './storage.js';
const staticFiles = {
    '/': ['index.html', 'text/html'],
    '/style.css': ['style.css', 'text/css'],
    '/app.js': ['app.js', 'text/javascript']
};

function json(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

function fail(res, status, error) {
    return json(res, status, { error });
}

function methodError(res, allow) {
    res.setHeader('Allow', allow);
    return fail(res, 405, 'Method Not Allowed');
}

async function addMovie(req, res) {
    let body = '';
    for await (const chunk of req) {
        body += chunk;
    }
    let data;
    try {
        data = JSON.parse(body);
    } catch {
        return fail(res, 400, 'Invalid JSON');
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return fail(res, 400, 'Expected a JSON object');
    }
    for (const key of ['title', 'genre', 'director']) {
        if (typeof data[key] !== 'string' || !data[key].trim()) {
            return fail(res, 400, `${key} is required and must be a string`);
        }
    }
    const { title, genre, director, year, watched } = data;
    if (!Number.isInteger(year) || year < 1888 || year > new Date().getFullYear() + 1) {
        return fail(res, 400, 'Invalid release year');
    }
    if (typeof watched !== 'boolean') {
        return fail(res, 400, 'watched must be boolean');
    }
    const movie = await create({
        title: title.trim(),
        genre: genre.trim(),
        director: director.trim(),
        year,
        watched
    });
    return json(res, 201, movie);
}

export async function route(req, res) {
    try {
        const { pathname, searchParams } = new URL(req.url, 'http://localhost');
        if (req.method === 'GET' && Object.hasOwn(staticFiles, pathname)) {
            const [file, type] = staticFiles[pathname];
            const content = await readFile(new URL('../public/' + file, import.meta.url));
            res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
            return res.end(content);
        }
        if (pathname === '/api/movies') {
            if (req.method === 'POST') {
                return await addMovie(req, res);
            }
            if (req.method !== 'GET') {
                return methodError(res, 'GET, POST');
            }
            const movies = await getAll();
            const genre = searchParams.get('genre');
            return json(res, 200, genre === null ? movies : movies.filter(m => m.genre.toLowerCase() === genre.toLowerCase()));
        }
        const match = pathname.match(/^\/api\/movies\/([^/]+)$/);
        if (match) {
            if (req.method !== 'GET') {
                return methodError(res, 'GET');
            }
            const movie = await getById(match[1]);
            return movie ? json(res, 200, movie) : fail(res, 404, 'Movie not found');
        }
        if (pathname.startsWith('/api')) {
            return fail(res, 404, 'Not Found');
        }
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>Not Found</h1>');
    } catch (error) {
        console.error(error);
        if (!res.headersSent) {
            return fail(res, 500, 'Internal Server Error');
        }
        res.end();
    }
}
