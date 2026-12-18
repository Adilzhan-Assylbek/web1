const form = document.querySelector('#form');
const filter = document.querySelector('#filter');
const list = document.querySelector('#movies');
const message = document.querySelector('#message');
let loadVersion = 0;

async function load() {
    const version = ++loadVersion;
    const genre = filter.value.trim();
    const response = await fetch('/api/movies' + (genre ? '?genre=' + encodeURIComponent(genre) : ''));
    const movies = await response.json();
    if (version !== loadVersion) {
        return;
    }
    if (!response.ok) {
        throw new Error(movies.error);
    }
    list.replaceChildren();
    document.querySelector('#count').textContent = `(${movies.length})`;
    for (const movie of movies) {
        const card = document.createElement('article');
        const title = document.createElement('h3');
        title.textContent = movie.title;
        const info = document.createElement('p');
        info.textContent = `${movie.genre} | ${movie.year} | ${movie.director}`;
        const status = document.createElement('span');
        status.className = 'status' + (movie.watched ? ' watched' : '');
        status.textContent = movie.watched ? 'Watched' : 'Plan to watch';
        card.append(title, info, status);
        list.append(card);
    }
    if (!movies.length) {
        list.textContent = 'No movies found.';
    }
}

function show(text, error = false) {
    message.textContent = text;
    message.className = error ? 'error' : '';
}

filter.addEventListener('input', () => load().catch(e => show(e.message, true)));

form.addEventListener('submit', async event => {
    event.preventDefault();
    const f = new FormData(form);
    const data = {
        title: f.get('title'),
        genre: f.get('genre'),
        director: f.get('director'),
        year: Number(f.get('year')),
        watched: f.has('watched')
    };
    try {
        const response = await fetch('/api/movies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error);
        }
        form.reset();
        filter.value = '';
        await load();
        show('Movie added successfully.');
    } catch (error) {
        show(error.message, true);
    }
});

load().catch(e => show(e.message, true));
