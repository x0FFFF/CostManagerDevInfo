# CostManagerDevInfo

Microservice for the **Cost Manager** project (Asynchronous Server-Side Development), exposing developer team information and persisting structured logs to MongoDB Atlas.

## Live Service

- Base URL: `https://costmanagerdevinfo.onrender.com`
- Endpoint: `GET /api/about`

## Tech Stack

- Node.js & Express.js
- MongoDB Atlas & Mongoose
- Pino (logging persisted to the `logs` collection)
- Render (Web Service)

## Environment Variables

Create a `.env` file (or configure in Render Environment):

    MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/cost_manager?retryWrites=true&w=majority
    PORT=3005
    LOG_LEVEL=info

## Run Locally

    npm install
    node server.js

## API Usage

- `GET /api/about` — Returns a JSON array with developer details (`first_name`, `last_name`).
