import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

export async function connecterDB() {
  try {
    await client.connect();

    console.log("MongoDB connecté avec succès !");

    return client.db(process.env.MONGODB_DB);

  } catch (erreur) {
    console.error("Erreur de connexion :", erreur.message);
    throw erreur;
  }
}