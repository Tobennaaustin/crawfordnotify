import { Model, Document, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';

/**
 * Thin data-access wrapper. Services depend on repositories rather than on
 * Mongoose directly, which keeps the database swappable and the services
 * unit-testable with a mocked repo.
 */
export abstract class BaseRepository<TDoc extends Document> {
  constructor(protected readonly model: Model<TDoc>) {}

  create(data: Partial<TDoc>): Promise<TDoc> {
    return this.model.create(data);
  }

  findById(id: string): Promise<TDoc | null> {
    return this.model.findById(id).exec();
  }

  findOne(filter: FilterQuery<TDoc>): Promise<TDoc | null> {
    return this.model.findOne(filter).exec();
  }

  find(filter: FilterQuery<TDoc>, options?: QueryOptions<TDoc>): Promise<TDoc[]> {
    return this.model.find(filter, null, options).exec();
  }

  count(filter: FilterQuery<TDoc>): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  updateById(id: string, update: UpdateQuery<TDoc>): Promise<TDoc | null> {
    return this.model.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  deleteById(id: string): Promise<TDoc | null> {
    return this.model.findByIdAndDelete(id).exec();
  }
}
