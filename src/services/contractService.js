const { Op } = require('sequelize');

/**
 * Function to fetch a contract by its ID for a specific profile
 * 
 * @param {number} contractId ID of the contract to be fetched
 * @param {number} profile_id ID of the client profile making the payment
 * @param {*} Contract Sequelize model for the Contract
 * @returns an object containing the contract details
 * @throws {Error} if the contract is not found or does not belong to the profile
 */
async function getContractByIdForProfile(contractId, profileId, Contract) {
    // DB query to find the contract by ID
    const contract = await Contract.findOne({ where: { id: contractId } });
    console.log(`contract after DB qyery is : ${JSON.stringify(contract)}`);

    // Check if the contract exists and belongs to the profile
    if (!contract) {
        throw { status: 404, message: 'Contract not found', error: 'NOT_FOUND' };
    }

    if (contract.ClientId != profileId && contract.ContractorId != profileId) {
        throw { status: 400, message: 'Contract doesn\'t belong to profile', error: 'BAD_REQUEST' };
    }

    // Return contracts if found
    return { success: true, data: { result: contract } };
}

/**
 * Function to fetch a list of contracts that are not terminated
 * 
 * @param {*} Contract Sequelize model for the Contract
 * @returns an array of contracts that are not terminated
 * @throws {Error} if there is an issue with the database query
 */
async function listContarcts(Contract) {
    // DB query to find all contracts that are not terminated
    const contracts = await Contract.findAll({ where: { status: { [Op.ne]: 'terminated' } } });
    console.log(`contracts after DB qyery is : ${JSON.stringify(contracts)}`);

    // Return a 404 error in case of no data found
    if (contracts.length === 0) {
        return { success: false, code: 404, error: 'NOT_FOUND', message: 'No contracts found in DB' };
    }
    // Return contracts if found
    return { success: true, data: { result: contracts } };
}

module.exports = {
    getContractByIdForProfile,
    listContarcts
};
