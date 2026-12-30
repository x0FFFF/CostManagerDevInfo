/*
 * CostManagerDevInfo microservice entry point.
 * Exposes GET /api/about returning team developers' first_name and last_name
 * without storing them in the users collection, and persists request/endpoint
 * logs via Pino into MongoDB Atlas.
 */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const pino = require('pino');
const Log = require('./models/log');

const app = express();
// Initialize Pino logger instance for structured server logging.
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const port = Number(process.env.PORT) || 3004;
const mongoUri = process.env.MONGO_URI;

// Parse incoming JSON request bodies.
app.use(express.json());

// Developer team details (replace placeholder names with real team members).
const developers = [
    { first_name: 'Daniel', last_name: 'Vasserman' },
    { first_name: 'Daniel', last_name: 'Shelgunov' }
];

/*
 * Helper that writes a log entry to both Pino stdout and MongoDB logs
 * collection without breaking the HTTP response if DB logging fails.
 */
async function writeLog(level, message, method, url, statusCode) {
    // Emit structured log to console via Pino.
    logger[level]({ method, url, statusCode }, message);

    // Skip database write when Mongoose is not currently connected.
    if (mongoose.connection.readyState !== 1) {
        return;
    }

    try {
        // Persist the log document into the shared logs collection.
        await Log.create({
            level,
            message,
            method,
            url,
            statusCode
        });
    } catch (err) {
        logger.error({ err: err.message }, 'Failed to save log to MongoDB');
    }
}

// Log every incoming HTTP request received by the server.
app.use((req, res, next) => {
    const fullUrl = req.originalUrl || req.url;
    writeLog('info', 'Incoming HTTP request', req.method, fullUrl, null);
    next();
});

// Return the list of developers with first_name and last_name only.
app.get(['/api/about', '/api/about/'], async (req, res) => {
    const fullUrl = req.originalUrl || req.url;
    await writeLog('info', 'Accessed /api/about endpoint', req.method, fullUrl, 200);
    return res.status(200).json(developers);
});

// Handle unknown routes with the required error JSON shape.
app.use(async (req, res) => {
    const fullUrl = req.originalUrl || req.url;
    await writeLog('warn', 'Route not found', req.method, fullUrl, 404);
    return res.status(404).json({
        id: 'NOT_FOUND',
        message: 'Requested endpoint does not exist'
    });
});

// Connect to MongoDB Atlas (if configured) and start the Express server.
async function startServer() {
    if (mongoUri) {
        try {
            // Connect Mongoose to the shared MongoDB Atlas cluster.
            await mongoose.connect(mongoUri);
            logger.info('Connected to MongoDB Atlas');
        } catch (err) {
            logger.error({ err: err.message }, 'MongoDB connection error');
        }
    } else {
        logger.warn('MONGO_URI is not set; running without DB log persistence');
    }

    // Start listening for HTTP requests on the configured port.
    app.listen(port, () => {
        logger.info({ port }, 'CostManagerDevInfo service is running');
    });
}

startServer();