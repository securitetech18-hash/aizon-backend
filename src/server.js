import "dotenv/config";
import { connecterDB } from "./config/database.js";
import { creerApp } from "./app.js";

const PORT = process.env.PORT || 5000;

// Connexion à MongoDB
const db = await connecterDB();

// Création de l'application Express
const app = await creerApp(db);

// Exportation pour Vercel
export default app;

// Démarrage local uniquement
if (process.env.VERCEL !== "1") {
    app.listen(PORT, () => {
        console.log(`AIZON en ligne sur http://localhost:${PORT}`);
    });
}