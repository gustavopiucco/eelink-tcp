import { MongoClient, Db } from 'mongodb';

declare global {
  // eslint-disable-next-line no-var
  var mongoCache: { client: MongoClient | null; db: Db | null } | undefined;
}

let client: MongoClient | null = null;
let db: Db | null = null;

async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  if (db) return db;

  const dbName = process.env.MONGODB_DBNAME || 'genesi';

  client = new MongoClient(uri);
  await client.connect();

  db = client.db(dbName);

  console.log(`✅ Connected to MongoDB: ${dbName}`);

  return db;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

export default getDatabase;