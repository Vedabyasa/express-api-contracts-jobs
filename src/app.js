const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const db = require('./model');
const { getProfile } = require('./middleware/getProfile');
const routes = require('./routes');
const swaggerDocument = YAML.load('./api/docs/swagger.yaml');

const app = express();

// Setting up Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Setting up the database connection
app.set('models', db);

// Enabling CORS for all routes
app.use(cors());

// Vaidating profile_id as part of Authrorization
app.use(getProfile);

// Adding all routes
app.use(routes);

module.exports = app;
