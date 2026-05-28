const { listUnpaidJobs, payForJobs, depositBalance } = require('../../services/jobService');
const { Op } = require('sequelize');

describe('listUnpaidJobs', () => {
    let mockModel;

    beforeEach(() => {
        mockModel = {
            Job: {
                findAll: jest.fn()
            },
        };
    });

    it('should return success with contract by id data', async () => {

        const mockResult = [{
            id: 1,
            ClientId: 1,
            ContractorId: 1
        }];

        mockModel.Job.findAll.mockResolvedValue(mockResult);

        const result = await listUnpaidJobs(mockModel);

        expect(result).toEqual({
            success: true,
            data: { result: mockResult }
        });

        expect(mockModel.Job.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return 404 if no contract found', async () => {

        mockModel.Job.findAll.mockResolvedValue([]);

        await expect(listUnpaidJobs(mockModel)).resolves.toEqual({
            success: false,
            code: 404,
            message: 'No unpaid jobs found in DB',
            error: 'NOT_FOUND'
        });
    });
});

describe('payForJobs', () => {
    let mockModel;
    let mockTransaction;

    const mockJob = {
        id: 1,
        price: 100,
        paid: false,
        Contract: {
            Client: { id: 1, balance: 200, save: jest.fn() },
            Contractor: { id: 2, balance: 50, save: jest.fn() }
        },
        save: jest.fn()
    };

    beforeEach(() => {
        jest.resetAllMocks();

        mockTransaction = {
            commit: jest.fn(),
            rollback: jest.fn(),
            LOCK: { UPDATE: 'UPDATE' }
        };

        mockModel = {
            Job: {
                findOne: jest.fn()
            },
            Contract: {},
            Profile: {},
            sequelize: {
                transaction: jest.fn().mockResolvedValue(mockTransaction)
            }
        };
    });

    it('pay for a job successfully', async () => {

        mockModel.Job.findOne.mockResolvedValue(mockJob);

        const result = await payForJobs(1, 1, mockModel);

        expect(mockModel.Job.findOne).toHaveBeenCalledWith({
            where: {
                id: 1,
                paid: { [Op.not]: true }
            },
            include: {
                model: mockModel.Contract,
                required: true,
                where: { ClientId: 1 },
                include: [
                    { model: mockModel.Profile, as: 'Client' },
                    { model: mockModel.Profile, as: 'Contractor' }
                ]
            },
            transaction: mockTransaction,
            lock: mockTransaction.LOCK.UPDATE
        });

        expect(mockJob.Contract.Client.save).toHaveBeenCalledWith({ transaction: mockTransaction });
        expect(mockJob.Contract.Contractor.save).toHaveBeenCalledWith({ transaction: mockTransaction });
        expect(mockJob.save).toHaveBeenCalledWith({ transaction: mockTransaction });
        expect(mockTransaction.commit).toHaveBeenCalled();

        expect(result).toEqual({ success: true, data: { result: { job_id: 1 } } });
    });

    it('should return 404 if job not found', async () => {
        mockModel.Job.findOne.mockResolvedValue(null);
    
        const result = await payForJobs(999, 1, mockModel);
    
        expect(mockTransaction.rollback).toHaveBeenCalled();
        expect(result).toEqual({
          success: false,
          code: 404,
          error: 'NOT_FOUND',
          message: 'Unpaid job not found for client'
        });
      });
    
      it('should return 400 if client has insufficient balance', async () => {
        const job = JSON.parse(JSON.stringify(mockJob));
        job.Contract.Client.balance = 50; // less than job.price
    
        mockModel.Job.findOne.mockResolvedValue(job);
    
        const result = await payForJobs(1, 1, mockModel);
    
        expect(mockTransaction.rollback).toHaveBeenCalled();
        expect(result).toEqual({
          success: false,
          code: 400,
          error: 'BAD_REQUEST',
          message: 'Insufficient balance'
        });
      });
    
      it('should handle unexpected errors and rollback transaction', async () => {
        mockModel.Job.findOne.mockRejectedValue(new Error('DB failure'));
    
        const result = await payForJobs(1, 1, mockModel);
    
        expect(mockTransaction.rollback).toHaveBeenCalled();
        expect(result).toEqual({
          success: false,
          code: 500,
          message: 'Payment failed',
          error: 'DB failure'
        });
      });
});

describe('depositBalance', () => {
    let mockModel;
    let mockProfile;
    let mockJobs;
  
    beforeEach(() => {
      jest.resetAllMocks();
  
      mockProfile = {
        id: 1,
        type: 'client',
        balance: 35,
        save: jest.fn()
      };
  
      mockJobs = [
        { price: 12 },
        { price: 34 }
      ];
  
      mockModel = {
        Profile: {
          findOne: jest.fn()
        },
        Job: {
          findAll: jest.fn()
        },
        Contract: {}
      };
    });
  
    it('Should deposit to user balance successfully', async () => {
      mockModel.Profile.findOne.mockResolvedValue(mockProfile);
      mockModel.Job.findAll.mockResolvedValue(mockJobs);
  
      const payload = { amount: 10 };
  
      const result = await depositBalance(1, payload, mockModel);
  
      expect(mockModel.Profile.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(mockModel.Job.findAll).toHaveBeenCalledWith({
        include: {
          model: mockModel.Contract,
          required: true,
          where: {
            ClientId: 1,
            status: { [Op.not]: 'terminated' }
          }
        },
        where: {
          paid: { [Op.not]: true }
        }
      });
  
      expect(mockProfile.balance).toBe(45);
      expect(mockProfile.save).toHaveBeenCalled();
  
      expect(result).toEqual({
        success: true,
        data: {
          result: {
            userId: 1,
            deposited: 10,
            newBalance: 45
          }
        }
      });
    });
  
    it('should return 400 if user is not a client', async () => {
      const nonClientProfile = { id: 2, type: 'contractor' };
      mockModel.Profile.findOne.mockResolvedValue(nonClientProfile);
  
      const result = await depositBalance(2, { amount: 50 }, mockModel);
  
      expect(result).toEqual({
        success: false,
        code: 400,
        error: 'BAD_REQUEST',
        message: 'User is not of type client'
      });
    });
  
    it('should return 400 if deposit exceeds 25% of unpaid job total', async () => {
      mockModel.Profile.findOne.mockResolvedValue(mockProfile);
      mockModel.Job.findAll.mockResolvedValue(mockJobs);
  
      const result = await depositBalance(1, { amount: 100 }, mockModel);
  
      expect(result).toEqual({
        success: false,
        code: 400,
        error: 'BAD_REQUEST',
        message: expect.stringContaining('Deposit exceeds 25%')
      });
    });
  
    it('should return 500 if Profile.findOne throws', async () => {
      mockModel.Profile.findOne.mockRejectedValue(new Error('DB error'));
  
      const result = await depositBalance(1, { amount: 50 }, mockModel);
  
      expect(result).toEqual({
        success: false,
        code: 500,
        message: 'Deposit failed',
        error: 'DB error'
      });
    });
  
    it('should return 500 if DB error occurs', async () => {
      mockModel.Profile.findOne.mockResolvedValue(mockProfile);
      mockModel.Job.findAll.mockRejectedValue(new Error('DB error'));
  
      const result = await depositBalance(1, { amount: 50 }, mockModel);
  
      expect(result).toEqual({
        success: false,
        code: 500,
        message: 'Deposit failed',
        error: 'DB error'
      });
    });
  });
  