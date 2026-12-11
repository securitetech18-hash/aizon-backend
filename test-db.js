import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();

  console.log("Connexion réussie !");

  const db = client.db(process.env.MONGODB_DB);

  const resultat = await db.command({ ping: 1 });

  console.log("Test MongoDB :", resultat);

} catch (erreur) {
  console.error("Échec de connexion :", erreur);
} finally {
  await client.close();
}