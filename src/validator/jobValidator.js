const Joi = require('joi');

// Schema for validating parameters for paying for jobs
const payForJobsSchema = Joi.object({
    job_id: Joi.number().integer().positive().required()
});

// Schema for validating parameters for depositing balance
const depositBalanceParamsSchema = Joi.object({
    userId: Joi.number().integer().positive().required()
});

// Schema for validating the body of the deposit balance request
const depositBalanceBodySchema = Joi.object({
    amount: Joi.number().positive().required().messages({
        'number.base': '"amount" must be a number',
        'number.positive': '"amount" must be a positive value',
        'any.required': '"amount" is required',
    }),
});

// Function to validate the parameters for paying for jobs
function validatePayForJobsParams(req, res, next) {
    const { error } = payForJobsSchema.validate(req.params);
    if (error) {
        return res.status(400).json({ messge: 'Schema Validation Failed', error: error.details[0].message });
    }
    next();
}

// Function to validate the parameters and body for depositing balance
function validateDepositBalance(req, res, next) {
    
    const { error: paramError } = depositBalanceParamsSchema.validate(req.params);
    if (paramError) {
        // If the parameters validation fails, return a 400 status with the error message
        return res.status(400).json({ messge: 'Schema Validation Failed', error: paramError.details[0].message });
    }

    const { error: bodyError } = depositBalanceBodySchema.validate(req.body, {
        convert: false, // To avoid converting string to number during validation
    });
    if (bodyError) {
        // If the body validation fails, return a 400 status with the error message
        return res.status(400).json({ messge: 'Schema Validation Failed', error: bodyError.details[0].message });
    }
    next();
}

module.exports = { validatePayForJobsParams, validateDepositBalance };
