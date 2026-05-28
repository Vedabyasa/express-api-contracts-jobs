const Joi = require('joi');

// Schema for validating the parameters for getting a contract by ID
const getContractByIdSchema = Joi.object({
    id: Joi.number().integer().positive().required()
});

// Function to validate the parameters for getting a contract by ID
function validateGetContractByIdParams(req, res, next) {
    const { error } = getContractByIdSchema.validate(req.params);
    if (error) {
        return res.status(400).json({ messge: 'Schema Validation Failed', error: error.details[0].message });
    }
    next();
}

module.exports = { validateGetContractByIdParams };
