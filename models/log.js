/*
 * Mongoose schema and model for persisting Pino HTTP and endpoint log
 * entries in the shared MongoDB Atlas logs collection.
 */
const mongoose = require('mongoose');

// Define the structure of each log document stored in MongoDB.
const logSchema = new mongoose.Schema(
    {
        // Log severity level (e.g., info, warn, error).
        level: {
            type: String,
            required: true
        },
        // Human-readable log message produced by Pino.
        message: {
            type: String,
            required: true
        },
        // HTTP method of the incoming request.
        method: {
            type: String,
            required: true
        },
        // Requested URL path including query string if present.
        url: {
            type: String,
            required: true
        },
        // HTTP response status code returned to the client.
        statusCode: {
            type: Number
        },
        // Timestamp when the log entry was created.
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        // Explicitly bind this model to the logs collection.
        collection: 'logs'
    }
);

// Export the Log model for use across the microservice.
module.exports = mongoose.model('Log', logSchema);