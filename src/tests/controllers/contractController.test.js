const { getContractById, getContractsList } = require('../../controllers/contractController');
const service = require('../../services/contractService');

jest.mock('../../services/contractService');

describe('getContractById Controller', () => {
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

    it('should return 200 and contracts by Id when successful', async () => {
        const mockClient = {
            id: 1,
            terms: "bla bla bla",
            status: "terminated",
            createdAt: "2025-05-24T23:36:04.941Z",
            updatedAt: "2025-05-24T23:36:04.941Z",
            ContractorId: 5,
            ClientId: 1
        };
        service.getContractByIdForProfile.mockResolvedValue({
            success: true,
            data: {
                result: mockClient
            },
        });

        await getContractById(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Fetching Contract By Id successful',
            result: mockClient
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.getContractByIdForProfile.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await getContractById(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.getContractByIdForProfile.mockRejectedValue(new Error());

        await getContractById(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});

describe('getContractsList Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and best profession when successful', async () => {
        const mockContracts = [
            {
                id: 2,
                terms: "bla bla bla",
                status: "in_progress",
                createdAt: "2025-05-24T23:36:04.941Z",
                updatedAt: "2025-05-24T23:36:04.941Z",
                ContractorId: 6,
                ClientId: 1
            }
        ]
        service.listContarcts.mockResolvedValue({
            success: true,
            data: {
                result: mockContracts
            }
        });

        await getContractsList(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Fetching list of non terminated contacts successful',
            result: mockContracts
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.listContarcts.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await getContractsList(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.listContarcts.mockRejectedValue(new Error());

        await getContractsList(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});
