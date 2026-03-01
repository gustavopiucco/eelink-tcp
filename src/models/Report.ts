import { ObjectId } from 'mongodb';
import { Repository, type TimestampConfig } from '../lib/repository';

export interface Report {
  _id?: ObjectId;
  deviceId: ObjectId;
  imei: string;
  batteryVoltage: number;
  createdAt?: Date;
  updatedAt?: Date;
}

class ReportRepository extends Repository<Report> {
  protected collectionName = 'reports';
  protected timestampConfig: TimestampConfig = {
    createdAt: true,
    updatedAt: false,
  };
}

export const reportRepository = new ReportRepository();
