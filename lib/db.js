import { MongoClient } from 'mongodb';
export async function appointments() {
  if (!globalThis._mongo) {
    globalThis._mongo = new MongoClient(process.env.MONGODB_URI).connect()
      .catch(e => { globalThis._mongo = null; throw e; }); // allow retry
  }
  const client = await globalThis._mongo;
  // Separate database, so your other project's data is not touched
  return client.db(process.env.MONGODB_DB || 'vaccine_clinic').collection('appointments');
}
