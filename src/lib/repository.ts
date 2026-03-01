import { Collection, ObjectId, Filter, UpdateFilter, WithId } from 'mongodb';
import getDatabase from './mongodb';

export type TimestampConfig = {
  createdAt: boolean;
  updatedAt: boolean;
};

export abstract class Repository<T extends { _id?: ObjectId }> {
  protected abstract collectionName: string;
  protected abstract timestampConfig: TimestampConfig;

  protected async getCollection(): Promise<Collection<T>> {
    const db = await getDatabase();
    return db.collection<T>(this.collectionName);
  }

  async findById(id: string | ObjectId): Promise<WithId<T> | null> {
    const objectId = typeof id === 'string' ? new ObjectId(id) : id;
    const collection = await this.getCollection();
    return (await collection.findOne({ _id: objectId } as Filter<T>)) as WithId<T> | null;
  }

  async findOne(filter: Filter<T>): Promise<WithId<T> | null> {
    const collection = await this.getCollection();
    return (await collection.findOne(filter)) as WithId<T> | null;
  }

  async findAll(filter: Filter<T> = {}): Promise<WithId<T>[]> {
    const collection = await this.getCollection();
    return (await collection.find(filter).toArray()) as WithId<T>[];
  }

  async create(data: Omit<T, '_id'>): Promise<WithId<T>> {
    const collection = await this.getCollection();
    const now = new Date();
    const dataWithTimestamp: any = { ...data };

    if (this.timestampConfig.createdAt) {
      dataWithTimestamp.createdAt = now;
    }
    if (this.timestampConfig.updatedAt) {
      dataWithTimestamp.updatedAt = now;
    }

    const result = await collection.insertOne(dataWithTimestamp);
    return { ...dataWithTimestamp, _id: result.insertedId } as WithId<T>;
  }

  async updateById(
    id: string | ObjectId,
    updates: Partial<T>,
  ): Promise<WithId<T> | null> {
    const objectId = typeof id === 'string' ? new ObjectId(id) : id;
    const collection = await this.getCollection();

    const updateData: any = { ...updates };
    if (this.timestampConfig.updatedAt) {
      updateData.updatedAt = new Date();
    }

    const result = await collection.findOneAndUpdate(
      { _id: objectId } as Filter<T>,
      { $set: updateData } as UpdateFilter<T>,
      { returnDocument: 'after' },
    );

    return (result as WithId<T> | null);
  }

  async updateOne(
    filter: Filter<T>,
    updates: Partial<T>,
  ): Promise<WithId<T> | null> {
    const collection = await this.getCollection();

    const updateData: any = { ...updates };
    if (this.timestampConfig.updatedAt) {
      updateData.updatedAt = new Date();
    }

    const result = await collection.findOneAndUpdate(
      filter,
      { $set: updateData } as UpdateFilter<T>,
      { returnDocument: 'after' },
    );

    return (result as WithId<T> | null);
  }

  async deleteById(id: string | ObjectId): Promise<boolean> {
    const objectId = typeof id === 'string' ? new ObjectId(id) : id;
    const collection = await this.getCollection();
    const result = await collection.deleteOne({ _id: objectId } as Filter<T>);
    return result.deletedCount > 0;
  }

  async deleteOne(filter: Filter<T>): Promise<boolean> {
    const collection = await this.getCollection();
    const result = await collection.deleteOne(filter);
    return result.deletedCount > 0;
  }

  async count(filter: Filter<T> = {}): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments(filter);
  }
}
