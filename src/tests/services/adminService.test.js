const { fetchBestProfession, fetchBestClient } = require('../../services/adminService');

describe('fetchBestProfession', () => {
    let mockModels;

    beforeEach(() => {
        const mockSequelize = {
            col: jest.fn((val) => val),
            fn: jest.fn((func, col) => `${func}(${col})`)
        };

        mockModels = {
            Job: {
                findAll: jest.fn()
            },
            Contract: {},
            Profile: {},
            sequelize: mockSequelize
        };
    });

    it('should return success with profession data', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        const mockResult = [{
            profession: 'test-proffession',
            totalEarned: 100
        }];

        mockModels.Job.findAll.mockResolvedValue(mockResult);

        const result = await fetchBestProfession(query, mockModels);

        expect(result).toEqual({
            success: true,
            data: { result: mockResult[0] }
        });

        expect(mockModels.Job.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return 404 if no profession data found', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        mockModels.Job.findAll.mockResolvedValue([]);

        const result = await fetchBestProfession(query, mockModels);

        expect(result).toEqual({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found for the given period'
        });
    });

    it('should return 500 if an error occurs', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        mockModels.Job.findAll.mockRejectedValue(new Error('DB Failure'));

        const result = await fetchBestProfession(query, mockModels);

        expect(result).toEqual({
            success: false,
            code: 500,
            message: 'Internal server error'
        });
    });
});

describe('fetchBestClient', () => {
    let mockModels;

    beforeEach(() => {
        const mockSequelize = {
            col: jest.fn((val) => val),
            fn: jest.fn((func, col) => `${func}(${col})`)
        };

        mockModels = {
            Job: {
                findAll: jest.fn()
            },
            Contract: {},
            Profile: {},
            sequelize: mockSequelize
        };
    });

    it('should return success with profession data', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31',
            limit: 1
        };

        const mockResult = [{
            id: 4,
            fullName: "Ash Kethcum",
            paid: 2020
        }];

        mockModels.Job.findAll.mockResolvedValue(mockResult);

        const result = await fetchBestClient(query, mockModels);

        expect(result).toEqual({
            success: true,
            data: { result: mockResult }
        });

        expect(mockModels.Job.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return 404 if no profession data found', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        mockModels.Job.findAll.mockResolvedValue([]);

        const result = await fetchBestClient(query, mockModels);

        expect(result).toEqual({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No data found for the given period'
        });
    });

    it('should return 500 if an error occurs', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        mockModels.Job.findAll.mockRejectedValue(new Error('DB Failure'));

        const result = await fetchBestClient(query, mockModels);

        expect(result).toEqual({
            success: false,
            code: 500,
            message: 'Internal server error'
        });
    });
});
