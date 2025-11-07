import express, { Request, Response, NextFunction } from 'express';
import { apiConfig } from './config.js';

const app = express();
const PORT = 8080;

// Middleware
function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
    res.on('finish', () => {
        if (res.statusCode >= 400) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`);
        }
    });
    next();
}

// new middleware to count file server hits
function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
    // increment the counter
    apiConfig.fileserverHits += 1;
    // move to the next middleware/handler
    next();
}

// new handlers
// handler for GET /metrics
function handlerMetrics(req: Request, res: Response){
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send(`Hits: ${apiConfig.fileserverHits}\n`);    
}

// handler for GET /reset
function handlerReset(req: Request, res: Response){
    apiConfig.fileserverHits = 0;
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send('OK');
}


// register all routes

//use logger for all requests
app.use(middlewareLogResponses);

// register the /app routes
app.use("/app", middlewareMetricsInc); // 1. run the counter first
app.use("/app", express.static("./src/app")); // 2. then serve the static files

// register the /healthz route
function handlerReadiness(req: Request, res: Response){
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send('OK');
}
app.get('/healthz', handlerReadiness);

// register the /metrics route
app.get('/metrics', handlerMetrics);

// register the /reset route
app.get('/reset', handlerReset);


//tell the server to start listening for requests
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});