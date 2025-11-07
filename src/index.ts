import express from 'express';

//create an instance of express app
const app = express();
const PORT = 8080;

//tell the server to start listening for requests
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});