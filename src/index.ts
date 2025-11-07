import express, { Request, Response } from 'express';

const app = express();
const PORT = 8080;

// serve static files from './src/app' directory 
// but mount then at the '/app' url path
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