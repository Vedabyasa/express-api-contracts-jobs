const { fetchBestProfession, fetchBestClient } = require('../services/adminService');

// Controller method tofetcg best proffession using adminService
exports.fetchBestProfession = async (req, res) => {
    // Accessing models from the app instance
    const models = req.app.get('models');
    // Extracting query parameters from the request
    const { query } = req;
    console.log(`received request to fetch best profession with query: ${JSON.stringify(query)}`);

    try {
        // Calling the service function to fetch best profession
        const result = await fetchBestProfession(query, models);
        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ error: result.error, message: result.message });
        }
        // Sending the response back as a JSON object
        res.json({ message: 'Fetching Best Profession successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.statusCode || 500).json({ message: err.message || 'Internal server error' });
    }
};

// Controller method to fetch best client using adminService
exports.fetchBestClient = async (req, res) => {
    // Accessing models from the app instance
    const models = req.app.get('models');
    // Extracting query parameters from the request
    const { query } = req;
    console.log(`received request to fetch best client with query: ${JSON.stringify(query)}`);

    try {
        //calling the service function to fetch best client
        const result = await fetchBestClient(query, models);

        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ error: result.error, message: result.message });
        }
        // Sending the response back as a JSON object
        res.json({ message: 'Fetching Best Clients successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};
