const { getContractByIdForProfile, listContarcts } = require('../../services/contractService');

describe('getContractByIdForProfile', () => {
    let mockContractModel;

    beforeEach(() => {
        mockContractModel = {
            findOne: jest.fn()
        };
    });

    it('should return success with contract by id data', async () => {

        const mockResult = {
            id: 1,
            ClientId: 1,
            ContractorId: 1
        };

        mockContractModel.findOne.mockResolvedValue(mockResult);

        const result = await getContractByIdForProfile(1, 1, mockContractModel);

        expect(result).toEqual({
            success: true,
            data: { result: mockResult }
        });

        expect(mockContractModel.findOne).toHaveBeenCalledTimes(1);
    });

    it('should return 404 if no contract found', async () => {

        mockContractModel.findOne.mockResolvedValue(null);

        await expect(getContractByIdForProfile(999, 101, mockContractModel)).rejects.toEqual({
            status: 404,
            message: 'Contract not found',
            error: 'NOT_FOUND'
        });
    });

    it('should return 400 if profile doesn\'t belong to id', async () => {

        const mockResult = {
            id: 1,
            ClientId: 10,
            ContractorId: 100
        };

        mockContractModel.findOne.mockResolvedValue(mockResult);

        await expect(getContractByIdForProfile(1, 1, mockContractModel)).rejects.toEqual({
            status: 400,
            message: 'Contract doesn\'t belong to profile',
            error: 'BAD_REQUEST'
        });
    });
});

describe('listContarcts', () => {
    let mockContractModel;

    beforeEach(() => {
        mockContractModel = {
            findAll: jest.fn()
        };
    });

    it('should return success with list of non terminated contract data', async () => {

        const mockResult = [{
            id: 1,
            ClientId: 2,
            ContractorId: 3
        }];

        mockContractModel.findAll.mockResolvedValue(mockResult);

        const result = await listContarcts(mockContractModel);

        expect(result).toEqual({
            success: true,
            data: { result: mockResult }
        });

        expect(mockContractModel.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return 404 if no contracts data found', async () => {
        const query = {
            start: '2023-01-01',
            end: '2023-12-31'
        };

        mockContractModel.findAll.mockResolvedValue([]);

        const result = await listContarcts(mockContractModel);

        expect(result).toEqual({
            success: false,
            code: 404,
            error: 'NOT_FOUND',
            message: 'No contracts found in DB'
        });
    });
});
