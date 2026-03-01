import { ObjectId } from 'mongodb';
import { Repository, type TimestampConfig } from '../lib/repository';

export interface Authentication {
  _id?: ObjectId;
  deviceId: ObjectId;
  imei: string;
  clientId: string;
  clientAddress: string;
  deviceInfo?: {
    language?: string | null;
    timezone?: number | null;
    systemVersion?: number | null;
    appVersion?: number | null;
    psVersion?: number | null;
    psOriginalSize?: number | null;
    psCompressedSize?: number | null;
    psChecksum?: number | null;
  } | null;
  logoutTime?: Date | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

class AuthenticationRepository extends Repository<Authentication> {
  protected collectionName = 'authentications';
  protected timestampConfig: TimestampConfig = {
    createdAt: true,
    updatedAt: false,
  };
}

export const authenticationRepository = new AuthenticationRepository();
