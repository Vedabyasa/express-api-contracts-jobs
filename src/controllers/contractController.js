const { getContractByIdForProfile, listContarcts } = require('../services/contractService');

// Controller method to get contract by ID for a specific profile
exports.getContractById = async (req, res) => {
    // Accessing models from the app instance
    const { Contract } = req.app.get('models');
    // Extracting profile_id from headers and contract ID from request parameters
    const { profile_id } = req.headers;
    const { id } = req.params;
    console.log(`received request to get contract with id: ${id} for profile_id: ${profile_id}`);

    try {
        // Calling the service function to get contract by ID for the specified profile
        const result = await getContractByIdForProfile(id, profile_id, Contract);

        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ error: result.error, message: result.message });
        }
        // Sending the response back as a JSON object
        res.json({ message: 'Fetching Contract By Id successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};

// Controller method to get the list of contracts
exports.getContractsList = async (req, res) => {
    // Accessing models from the app instance
    const { Contract } = req.app.get('models');
    console.log('received request to get list of contracts');

    try {
        // Calling the service function to list all contracts
        const result = await listContarcts(Contract);
        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ error: result.error, message: result.message });
        }
        // Sending the response back as a JSON object
        res.json({ message: 'Fetching list of non terminated contacts successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};
