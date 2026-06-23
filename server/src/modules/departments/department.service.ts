import { ApiError } from '../../common/errors/ApiError';
import { departmentRepository } from '../../repositories/department.repository';
import { DepartmentDoc } from '../../models';

const toDTO = (d: DepartmentDoc) => ({
  id: String(d._id),
  name: d.name,
  code: d.code,
  description: d.description,
});

export const departmentService = {
  async list() {
    const items = await departmentRepository.findAll();
    return items.map(toDTO);
  },
  async create(input: { name: string; code: string; description?: string }) {
    const dept = await departmentRepository.create(input);
    return toDTO(dept);
  },
  async update(id: string, input: Partial<{ name: string; code: string; description?: string }>) {
    const dept = await departmentRepository.updateById(id, input);
    if (!dept) throw ApiError.notFound('Department not found');
    return toDTO(dept);
  },
  async remove(id: string) {
    const dept = await departmentRepository.deleteById(id);
    if (!dept) throw ApiError.notFound('Department not found');
    return { id };
  },
};
