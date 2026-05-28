const express = require('express');
const router = express.Router();

const contractController = require('../controllers/contractController');
const jobController = require('../controllers/jobController');
const adminController = require('../controllers/adminController');

const { validateBestClientQuery, validateBestProfessionQuery } = require('../validator/adminValidator');
const { validatePayForJobsParams, validateDepositBalance } = require('../validator/jobValidator');
const { validateGetContractByIdParams } = require('../validator/contractValidator');

// Adding Routes for Contracts
router.get('/contracts/:id', validateGetContractByIdParams, contractController.getContractById);
router.get('/contracts', contractController.getContractsList);

// Adding Routes for Jobs
router.get('/jobs/unpaid', jobController.listUnpaidJobs);
router.post('/jobs/:job_id/pay', validatePayForJobsParams, jobController.payForJobs);

// Adding Route for Deposits
router.post('/balances/deposit/:userId', validateDepositBalance, jobController.depositBalance);

// Adding Routes for Admin activities
router.get('/admin/best-profession', validateBestProfessionQuery, adminController.fetchBestProfession);
router.get('/admin/best-clients', validateBestClientQuery, adminController.fetchBestClient);

module.exports = router;
