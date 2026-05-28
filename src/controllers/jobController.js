const { listUnpaidJobs, payForJobs, depositBalance } = require('../services/jobService');

// Controller method to list unpaid jobs
exports.listUnpaidJobs = async (req, res) => {
    // Accessing models from the app instance
    const models = req.app.get('models');
    console.log('received request to list unpaid jobs');

    try {
        // Calling the service function to list unpaid jobs
        const result = await listUnpaidJobs(models);

        if (!result.success) {
            return res.status(result.code).json({ error: result.error, message: result.message });
        }
        // Sending the response back as a JSON object
        res.json({ message: 'Fetching list of unpaid jobs successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};

// Controller method to pay for jobs
exports.payForJobs = async (req, res) => {
    // Accessing models from the app instance
    const models = req.app.get('models');
    // Extracting job_id from request parameters and profile_id from headers
    const { job_id } = req.params;
    const profile_id = parseInt(req.headers.profile_id, 10);
    console.log(`received request to pay for jobs for job id: ${job_id} for profile_id: ${profile_id}`);
    try {
        // Calling the service function to pay for jobs
        const result = await payForJobs(job_id, profile_id, models);

        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ message: result.message, error: result.error });
        }

        // Sending the response as a JSON after successful payment
        res.json({ message: 'Payment successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};

// Controller method to deposit balance
exports.depositBalance = async (req, res) => {
    // Accessing models from the app instance
    const models = req.app.get('models');
    // Extracting userId from request parameters and body from request
    const { userId } = req.params;
    const { body } = req;
    console.log(`received request to deposit balance for user id: ${userId} with body: ${JSON.stringify(body)}`);

    try {
        // Calling the service function to deposit balance
        const result = await depositBalance(userId, body, models);

        // Handling error in case of failure in DB call
        if (!result.success) {
            return res.status(result.code).json({ message: result.message, error: result.error });
        }

        // Sending the response as a JSON after successful deposit
        res.json({ message: 'Deposit successful', ...result.data });
    } catch (err) {
        // Error Handling: Sending error response with status code and message
        res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
    }
};
