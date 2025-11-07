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
// handler to create an HTML page for admins
function handlerAdminMetrics(req: Request, res: Response) {
    // set the correct content type for HTML
    res.set('Content-Type', 'text/html; charset=utf-8');
    // build the HTML string, injecting the live hit count
    const htmlBody = `
    <html>
      <head><title>Admin Metrics</title></head>
      <body>
        <h1>File Server Hits</h1><
        <p>Total Hits: ${apiConfig.fileserverHits}</p>
        </body>
    </html>
    `;
    // send the HTML as the response
    res.send(htmlBody);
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

// routes for the API 
app.get("/api/healthz", handlerReadiness);

// new routes for admin dashboard
app.get("/admin/metrics", handlerAdminMetrics);
app.get("/admin/reset", handlerReset);

//---start server-----
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});