import express, { Request, Response, NextFunction } from 'express';
import { apiConfig } from './config.js';

const app = express();
const PORT = 8080;

// ----Middleware---
function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
    res.on('finish', () => {
        if (res.statusCode >= 400) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`);
        }
    });
    next();
}

function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
    apiConfig.fileserverHits += 1;
    next();
}

//--- handlers---
function handlerMetrics(req: Request, res: Response){
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send(`Hits: ${apiConfig.fileserverHits}\n`);    
}

function handlerReset(req: Request, res: Response){
    apiConfig.fileserverHits = 0;
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send('OK');
}

function handlerReadiness(req: Request, res: Response){
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send('OK');
}


// ----register all routes---

// use logger for all requests
app.use(middlewareLogResponses);

// routes for the front-end app (no change from before)
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

// routes for the API (updated)
app.get("/api/healthz", handlerReadiness);
app.get("/api/metrics", handlerMetrics);
app.post("/api/reset", handlerReset);


//---start server-----
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});