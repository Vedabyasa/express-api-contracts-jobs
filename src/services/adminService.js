const { Op, fn, col } = require('sequelize');

/**
 * Function to fetch the best profession based on total earnings within a specified date range
 * 
 * @param {*} query object containing start and end dates
 * @param {*} models models object containing Job, Contract, Profile, and sequelize
 * @returns an object containing the best profession and total earnings
 * @throws {Error} if there is an error during the database query
 */
async function fetchBestProfession(query, models) {
    const { Job, Contract, Profile, sequelize } = models;

    try {
        const { start, end } = query;

        // Converting dates to UTC format
        const startDate = new Date(start + 'T00:00:00Z');
        const endDate = new Date(end + 'T23:59:59.999Z');

        // DB call to fetch the best profession
        const result = await Job.findAll({
            attributes: [
                [sequelize.col('Contract.Contractor.profession'), 'profession'],
                [sequelize.fn('sum', sequelize.col('price')), 'totalEarned']
            ],
            where: {
                paid: true,
                paymentDate: {
                    [Op.between]: [startDate, endDate],
                },
            },
            include: [{
                model: Contract,
                attributes: [],
                include: [{
                    model: Profile,
                    as: 'Contractor',
                    attributes: []
                }]
            }],
            group: ['Contract.Contractor.profession'],
            order: [[sequelize.fn('sum', sequelize.col('price')), 'DESC']],
            limit: 1,
            raw: true
        });
        console.log(`result after fetching best profession from DB is : ${JSON.stringify(result)}`);

        // Return a 404 error in case of no data found
        if (result.length === 0) {
            return { success: false, code: 404, error: 'NOT_FOUND', message: 'No data found for the given period' };
        }
        // Return the best profession with total earnings
        return { success: true, data: { result: result[0] } };

    } catch (err) {
        console.error('Error fetching best profession:', err);
        return { success: false, code: 500, message: 'Internal server error' };
    }
}

/**
 * Function to fetch the best client based on total payments made within a specified date range
 * 
 * @param {*} query object containing start, end dates and limit
 * @param {*} models models object containing Job, Contract, Profile, and sequelize
 * @returns an object containing the best client and total paid amount
 * @throws {Error} if there is an error during the database query
 */
async function fetchBestClient(query, models) {
    const { Job, Contract, Profile } = models;

    try {
        let { start, end, limit } = query;

        // Converting dates to UTC format
        const startDate = new Date(start + 'T00:00:00Z');
        const endDate = new Date(end + 'T23:59:59.999Z');

        // Validate and set default limit if not provided
        if (!limit || limit < 1) limit = 2;

        // DB call to fetch the best client based on total payments made
        const result = await Job.findAll({
            attributes: [
                [col('Contract.Client.id'), 'id'],
                [fn('concat', col('Contract.Client.firstName'), ' ', col('Contract.Client.lastName')), 'fullName'],
                [fn('sum', col('price')), 'paid']
            ],
            where: {
                paid: true,
                paymentDate: {
                    [Op.between]: [startDate, endDate],
                },
            },
            include: [{
                model: Contract,
                attributes: [],
                include: [{
                    model: Profile,
                    as: 'Client',
                    attributes: []
                }]
            }],
            group: ['Contract.Client.id'],
            order: [[fn('sum', col('price')), 'DESC']],
            limit,
            raw: true
        });
        console.log(`result after DB query is : ${JSON.stringify(result)}`);

        // Return a 404 error in case of no data found
        if (result.length === 0) {
            return { success: false, code: 404, error: 'NOT_FOUND', message: 'No data found for the given period' };
        }
        // Return the best clients with total payments made
        return { success: true, data: { result: result } };

    } catch (err) {
        // Log the error and return a 500 status code
        console.error('Error fetching best profession:', err);
        return { success: false, code: 500, message: 'Internal server error' };
    }
}

module.exports = {
    fetchBestProfession,
    fetchBestClient
};
