const { listUnpaidJobs, payForJobs, depositBalance } = require('../../controllers/jobController');
const service = require('../../services/jobService');

jest.mock('../../services/jobService');

describe('listUnpaidJobs Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            },
            params: { id: '1' },
            headers: { profile_id: '5' }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and list of unpaid jobs request successful', async () => {
        const mockUnpaidJobs = [{
            id: 2,
            description: "work",
            price: 201,
            paid: null,
            paymentDate: null,
            createdAt: "2025-05-24T23:36:04.942Z",
            updatedAt: "2025-05-24T23:36:04.942Z",
            ContractId: 2,
            Contract: {
                id: 2,
                terms: "bla bla bla",
                status: "in_progress",
                createdAt: "2025-05-24T23:36:04.941Z",
                updatedAt: "2025-05-24T23:36:04.941Z",
                ContractorId: 6,
                ClientId: 1
            }
        }]
        service.listUnpaidJobs.mockResolvedValue({
            success: true,
            data: {
                result: mockUnpaidJobs
            },
        });

        await listUnpaidJobs(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Fetching list of unpaid jobs successful',
            result: mockUnpaidJobs
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.listUnpaidJobs.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await listUnpaidJobs(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.listUnpaidJobs.mockRejectedValue(new Error());

        await listUnpaidJobs(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});

describe('payForJobs Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            },
            params: { id: '1' },
            body: { amount: 100 },
            headers: { profile_id: '5' }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and payment for jobs will be done when successful', async () => {
        const mockResult =  {
            job_id: 3
        };
        service.payForJobs.mockResolvedValue({
            success: true,
            data: {
                result: mockResult
            }
        });

        await payForJobs(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Payment successful',
            result: mockResult
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.payForJobs.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await payForJobs(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.payForJobs.mockRejectedValue(new Error());

        await payForJobs(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});

describe('depositBalance Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            },
            params: { userId: '4' },
            body: { amount: 50 }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and when balance transfter is successful', async () => {
        const mockResult = {
            userId: "4",
            deposited: 50,
            newBalance: 51.3
        };
        service.depositBalance.mockResolvedValue({
            success: true,
            data: {
                result: mockResult
            }
        });

        await depositBalance(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Deposit successful',
            result: mockResult
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.depositBalance.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await depositBalance(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.depositBalance.mockRejectedValue(new Error());

        await depositBalance(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});
