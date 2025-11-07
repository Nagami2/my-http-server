import express, { Request, Response, NextFunction } from 'express';

const app = express();
const PORT = 8080;

// Middleware
// 1. define the middleware function
function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
    // attach the "finish" event listner
    res.on('finish', () => {
        // we can only get the status code after the handler has run
        const statusCode = res.statusCode;
    
        // check for non-OK (4xx and 5xx) status codes
        if (statusCode >= 400) {
            // log the method, url and status code
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${statusCode}`);
        }
    });
    // call the next middleware/handler in the chain
    next();
}


// 2. use the middleware at the application level
// this comes before other routes and handlers
app.use(middlewareLogResponses);

// Serve static files from the "src/app" directory at the "/app" route
app.use('/app', express.static('./src/app'));

// 1. handler function for readiness endpoint
function handlerReadiness(req: Request, res: Response) {
    // set the correct header
    res.set('Content-Type', 'text/plain; charset=utf-8');

    //send OK body text
    res.send('OK');
}

//2. register route with express app
app.get('/healthz', handlerReadiness);

//tell the server to start listening for requests
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});