const { fetchBestProfession, fetchBestClient } = require('../../controllers/adminController');
const service = require('../../services/adminService');

jest.mock('../../services/adminService');

describe('fetchBestProfession Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            },
            query: { start: '2020-01-01', end: '2020-12-31' },
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and best profession when successful', async () => {
        service.fetchBestProfession.mockResolvedValue({
            success: true,
            data: {
                result: {
                    profession: 'test-profession',
                    totalEarned: 100
                },
            },
        });

        await fetchBestProfession(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Fetching Best Profession successful',
            result: {
                profession: 'test-profession',
                totalEarned: 100
            },
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.fetchBestProfession.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await fetchBestProfession(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.fetchBestProfession.mockRejectedValue(new Error());

        await fetchBestProfession(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});

describe('fetchBestClient Controller', () => {
    let req, res;

    beforeEach(() => {
        req = {
            app: {
                get: jest.fn().mockReturnValue('mockedModels'),
            },
            query: { start: '2020-01-01', end: '2020-12-31', limit: 1 },
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it('should return 200 and best clients when successful', async () => {
        service.fetchBestClient.mockResolvedValue({
            success: true,
            data: {
                result: [
                    {
                        id: 4,
                        fullName: "Ash Kethcum",
                        paid: 2020
                    }
                ]
            }
        });

        await fetchBestClient(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'Fetching Best Clients successful',
            result: [
                {
                    id: 4,
                    fullName: "Ash Kethcum",
                    paid: 2020
                }
            ]
        });
    });

    it('should return appropriate error if service returns failure', async () => {
        service.fetchBestClient.mockResolvedValue({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found',
        });

        await fetchBestClient(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'NOT_FOUND',
            message: 'No data found',
        });
    });

    it('should return 500 if an exception is thrown', async () => {
        service.fetchBestClient.mockRejectedValue(new Error());

        await fetchBestClient(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });
});
