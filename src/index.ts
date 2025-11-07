import express from 'express';

const app = express();
const PORT = 8080;

//tell express to serve static files from current directory
app.use(express.static('.'));


//tell the server to start listening for requests
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});