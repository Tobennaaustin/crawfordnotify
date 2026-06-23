import { BaseRepository } from './BaseRepository';
import { DepartmentModel, DepartmentDoc } from '../models';

class DepartmentRepository extends BaseRepository<DepartmentDoc> {
  constructor() {
    super(DepartmentModel);
  }

  findAll(): Promise<DepartmentDoc[]> {
    return this.model.find().sort({ name: 1 }).exec();
  }
}

export const departmentRepository = new DepartmentRepository();
