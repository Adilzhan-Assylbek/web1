import http from 'node:http';
import { route } from './modules/router.js';
import { log } from './modules/logger.js';
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
    log(req, res);
    route(req, res);
}).listen(port, () => console.log(`Server running at http://localhost:${port}`));
