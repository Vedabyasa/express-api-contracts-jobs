const Joi = require('joi');

// Schema for validating query parameters for best profession
const bestProfessionQuerySchema = Joi.object({
    start: Joi.date().iso().required().label('Start Date'),
    end: Joi.date().iso().required().label('End Date')
}).custom((value, helpers) => {
    if (value.end <= value.start) {
        return helpers.message('"end" must be greater than "start"');
    }
    return value;
});

// Schema for validating query parameters for best client
const bestClientQuerySchema = Joi.object({
    start: Joi.date().iso().required().label('Start Date'),
    end: Joi.date().iso().required().label('End Date'),
    limit: Joi.number().integer().min(1).optional().label('Limit'),
}).custom((value, helpers) => {
    if (value.end <= value.start) {
        return helpers.message('"end" must be greater than "start"');
    }
    return value;
});

// Function to validate the best profession query parameters
function validateBestProfessionQuery(req, res, next) {
    const { error } = bestProfessionQuerySchema.validate(req.query);
    if (error) {
        return res.status(400).json({ messge: 'Schema Validation Failed', error: error.details[0].message });
    }
    next();
}

// Function to validate the best client query parameters
function validateBestClientQuery(req, res, next) {
    const { error } = bestClientQuerySchema.validate(req.query);
    if (error) {
        return res.status(400).json({ messge: 'Schema Validation Failed', error: error.details[0].message });
    }
    next();
}

module.exports = { validateBestProfessionQuery, validateBestClientQuery };
