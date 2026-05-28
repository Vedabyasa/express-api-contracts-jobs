const { Op } = require('sequelize');

/**
 * Function to fetch a list of unpaid jobs along with their associated contracts
 * 
 * @param {*} models models object containing Job and Contract
 * @returns an object containing the list of unpaid jobs
 * @throws {Error} if there is an error during the database query
 */
async function listUnpaidJobs(models) {
    const { Job, Contract } = models;
    // DB query to find all unpaid jobs with their associated contracts
    const unpaidJobs = await Job.findAll({
        where: {
            paid: { [Op.not]: true },
        },
        include: [{
            model: Contract,
            required: true,
            where: {
                status: { [Op.in]: ['new', 'in_progress'] }
            }
        }]
    });
    console.log(`list of unpaid Jobs after DB qyery is : ${JSON.stringify(unpaidJobs)}`);

    // Return a 404 error in case of no data found
    if (unpaidJobs.length === 0) {
        return { success: false, code: 404, error: 'NOT_FOUND', message: 'No unpaid jobs found in DB' };
    }
    // Return the best profession with total earnings
    return { success: true, data: { result: unpaidJobs } };
}

/**
 * Function to pay for jobs by updating the job status and transferring funds between client and contractor
 * 
 * @param {number} job_id ID of the job to be paid
 * @param {number} profile_id ID of the client profile making the payment
 * @param {*} models models object containing Job and Contract
 * @returns an object containing the result of the payment operation
 * @throws {Error} if there is an error during the database query
 */
async function payForJobs(job_id, profile_id, models) {
    const { Job, Contract, Profile, sequelize } = models;
    // Start a transaction to ensure atomicity
    const t = await sequelize.transaction();

    try {
        // DB query to find the job by ID and ensure it is unpaid
        const job = await Job.findOne({
            where: {
                id: job_id,
                paid: { [Op.not]: true }
            },
            include: {
                model: Contract,
                required: true,
                where: { ClientId: profile_id },
                include: [
                    { model: Profile, as: 'Client' },
                    { model: Profile, as: 'Contractor' }
                ]
            },
            transaction: t,
            lock: t.LOCK.UPDATE
        });
        console.log(`Job details is : ${JSON.stringify(job)}`);

        // Check if the job exists and belongs to the client
        if (!job) {
            await t.rollback();
            return { success: false, code: 404, error: 'NOT_FOUND', message: 'Unpaid job not found for client' };
        }

        const client = job.Contract.Client;
        const contractor = job.Contract.Contractor;

        // Check if the client has sufficient balance to pay for the job
        if (client.balance < job.price) {
            await t.rollback();
            return { success: false, code: 400, error: 'BAD_REQUEST', message: 'Insufficient balance' };
        }

        // Update balances and job status
        client.balance -= job.price;
        contractor.balance += job.price;
        job.paid = true;
        job.paymentDate = new Date();

        // Save the updated records within the transaction
        await Promise.all([
            client.save({ transaction: t }),
            contractor.save({ transaction: t }),
            job.save({ transaction: t })
        ]);

        // Commit the transaction
        await t.commit();
        return { success: true, data: { result: { job_id: job.id } } };

    } catch (err) {
        // Rollback the transaction in case of an error
        console.error(`Error during payment processing: ${err.message}`);
        await t.rollback();
        return { success: false, code: 500, message: 'Payment failed', error: err.message };
    }
}

/**
 * Function to deposit balance for a client profile, ensuring it does not exceed 25% of unpaid jobs total
 * 
 * @param {number} userId ID of the user making the deposit
 * @param {Object} payload object containing the deposit amount
 * @param {*} models models object containing Job and Contract
 * @returns an object containing the result of the deposit operation
 * @throws {Error} if there is an error during the database query
 */
async function depositBalance(userId, payload, models) {
    const { Job, Contract, Profile } = models;

    try {
        const { amount } = payload;

        // DB query to find the profile by userId
        const profile = await Profile.findOne({ where: { id: userId } });
        // Check if the profile exists and is of type 'client'
        if (!profile || profile.type !== 'client') {
            return { success: false, code: 400, error: 'BAD_REQUEST', message: 'User is not of type client' };
        }

        // DB query to find all unpaid jobs for the client
        const unpaidJobs = await Job.findAll({
            include: {
                model: Contract,
                required: true,
                where: {
                    ClientId: userId,
                    status: { [Op.not]: 'terminated' }
                }
            },
            where: {
                paid: { [Op.not]: true }
            }
        });
        console.log(`unpaid Jobs after DB query: ${JSON.stringify(unpaidJobs)}`);

        const totalUnpaid = unpaidJobs.reduce((sum, job) => sum + parseFloat(job.price), 0);
        const maxDepositAllowed = totalUnpaid * 0.25;

        // Check if the deposit amount exceeds 25% of the total unpaid jobs
        if (amount > maxDepositAllowed) {
            return {
                success: false,
                code: 400,
                error: 'BAD_REQUEST',
                message: `Deposit exceeds 25% of unpaid jobs total. Max allowed: ${maxDepositAllowed}`
            };
        }

        profile.balance += amount;
        // Save the updated profile balance
        await profile.save();

        return {
            success: true,
            data: { result: { userId, deposited: amount, newBalance: profile.balance } }
        };

    } catch (err) {
        // Log the error and return a failure response
        console.error(`Error during deposit processing: ${err.message}`);
        return { success: false, code: 500, message: 'Deposit failed', error: err.message };
    }
}

module.exports = {
    listUnpaidJobs,
    payForJobs,
    depositBalance
};
