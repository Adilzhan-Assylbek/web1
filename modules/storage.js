import { readFile, writeFile, mkdir } from 'node:fs/promises';
const dir = new URL('../data/', import.meta.url);
const file = new URL('movies.json', dir);
let queue = Promise.resolve();

async function readMovies() {
    try {
        const movies = JSON.parse(await readFile(file, 'utf8'));
        if (!Array.isArray(movies)) {
            throw new Error('Expected array');
        }
        return movies;
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
        await mkdir(dir, { recursive: true });
        await writeFile(file, '[]');
        return [];
    }
}

function enqueue(fn) {
    const job = queue.then(fn);
    queue = job.catch(() => {});
    return job;
}

export function getAll() {
    return enqueue(readMovies);
}

export async function getById(id) {
    return (await getAll()).find(movie => String(movie.id) === id);
}

export function create(data) {
    return enqueue(async () => {
        const movies = await readMovies();
        const id = Math.max(0, ...movies.map(m => m.id)) + 1;
        const movie = { id, ...data };
        movies.push(movie);
        await writeFile(file, JSON.stringify(movies, null, 2));
        return movie;
    });
}
