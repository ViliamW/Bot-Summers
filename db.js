import { MongoClient, ServerApiVersion } from 'mongodb';

async function connectToDatabase() {
  const uri = process.env.MONGO_URI;

  // Hace la conexión con la API de forma más estable
  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("Conexión exitosa a MongoDB!");
  } catch (error) {
    console.error("Error al conectar a MongoDB:", error);
  } finally {
    await client.close();
  }
}

export default connectToDatabase;

