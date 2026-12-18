# Movie Watch List
Assignment 1 | SE-2504
Assylbek Adilzhan, Zhorabay Nurzaman, Mansur Kassym

## Run
Install Node.js LTS. Open a terminal in this folder and run `npm start`.
Open http://localhost:3000. No dependencies or npm install required.
Use `npm run dev` for watch mode.

## API
- GET /api/movies: all movies
- GET /api/movies?genre=Sci-Fi: filter by genre (case insensitive)
- GET /api/movies/1: one movie
- POST /api/movies: add a movie with JSON body

Example body: {"title":"Dune","genre":"Sci-Fi","director":"Denis Villeneuve","year":2021,"watched":false}

Storage: data/movies.json. Server assigns IDs. Logs: logs/requests.log.
Error cases: invalid JSON or missing field (400), unknown ID/path (404), DELETE /api/movies (405), invalid storage JSON (500).
Import Postman_collection.json into Postman for manual tests. POST changes the data file. Back up the data before testing missing/corrupt file cases.
