import express, { Request, Response, NextFunction } from 'express';
import { apiConfig } from './config.js';
import { ClientError, BadRequestError } from './errors.js';

const app = express();
const PORT = 8080;

// ----Middleware---
// built in JSON body parser middleware
app.use(express.json());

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

// define the list of profane words(in lowercae)
const profaneWords = ['kerfuffle', 'sharbert', 'fornax'];

// clean string by replacing profane words with asterisks
function cleanText(text: string): string {
    const words = text.split(" ");
    const cleanedWords = words.map(word => {
        if(profaneWords.includes(word.toLowerCase())){
            return "****";
        }
        // if not return 
        return word;
    });
    return cleanedWords.join(" ");
}

// updating error handler to be smart
function errorHandler(
    err: Error, // this 'err' param is what makes it an error handler
    req: Request,
    res: Response,
    next: NextFunction
){
    // check if it's one of our custom ClientErrors
    if (err instanceof ClientError){
        // send the specific status code and message
        res.status(err.statusCode).header('Content-Type', 'application/json').send(
            JSON.stringify({ error: err.message })
        );
    } else {
        // 2. if it's a generic error, it's an unexpected error bug
        console.log(err); // log the real bug

        // send a generic 500 response
        res.status(500).header('Content-Type', 'application/json').send(
            JSON.stringify({ error: "Something went wrong on our end"})
        );
    }
}

// handler for validating chirps updated
function handlerValidateChirp(req: Request, res: Response){
    const parsedBody = req.body;

    // validation1: check for correct format
    if(!parsedBody.body || typeof parsedBody.body !== 'string'){
        res.status(400).header('Content-Type', 'application/json').send(
            JSON.stringify({ error: "Invalid chirp format"})
        );
        return;
    }

    const chirpText: string = parsedBody.body;

    // validation2: check length
    if(chirpText.length > 140){
        // using the new BadRequestError class
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }
    // clean the chirp text
    const cleanedChirp = cleanText(chirpText);

    // send the successful response
    res.status(200).header('Content-Type', 'application/json').send(
        JSON.stringify({ cleanedBody: cleanedChirp })
    );
}



// ----register all routes---

// use logger for all requests
app.use(middlewareLogResponses);

// routes for the front-end app (no change from before)
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));

// routes for the API 
app.get("/api/healthz", handlerReadiness);
app.post("/api/validate_chirp", handlerValidateChirp); //register chirp validation

// new routes for admin dashboard
app.get("/admin/metrics", handlerAdminMetrics);
app.post("/admin/reset", handlerReset); //updated to POST

// global error handler (should be registered last)
app.use(errorHandler);

//---start server-----
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});