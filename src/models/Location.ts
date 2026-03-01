import { ObjectId } from 'mongodb';
import { Repository, type TimestampConfig } from '../lib/repository';

export interface Location {
  _id?: ObjectId;
  deviceId: ObjectId;
  imei: string;
  latitude: number;
  longitude: number;
  altitude?: number | null;
  speed?: number | null;
  course?: number | null;
  satellites?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

class LocationRepository extends Repository<Location> {
  protected collectionName = 'locations';
  protected timestampConfig: TimestampConfig = {
    createdAt: true,
    updatedAt: true,
  };
}

export const locationRepository = new LocationRepository();