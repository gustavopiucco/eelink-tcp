import { ObjectId } from 'mongodb';
import { Repository, type TimestampConfig } from '../lib/repository';

export interface Device {
  _id?: ObjectId;
  imei: string;
  createdAt?: Date;
  updatedAt?: Date;
}

class DeviceRepository extends Repository<Device> {
  protected collectionName = 'devices';
  protected timestampConfig: TimestampConfig = {
    createdAt: true,
    updatedAt: true,
  };
}

export const deviceRepository = new DeviceRepository();
