import "dotenv/config";
import { connecterDB } from "./config/database.js";
import { creerApp } from "./app.js";

const PORT = process.env.PORT || 3000;

async function demarrerServeur() {
  try {
    const db = await connecterDB();

    const app = await creerApp(db);

    app.listen(PORT, () => {
      console.log(`AIZON en ligne sur http://localhost:${PORT}`);
    });

  } catch (erreur) {
    console.error("Erreur au démarrage :", erreur);
    process.exit(1);
  }
}

demarrerServeur();