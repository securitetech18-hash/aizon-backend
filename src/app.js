import express from "express";
import cors from "cors";

import { creerModeleUser } from "./models/User.js";
import { creerAuthRoutes } from "./routes/authRoutes.js";

import { creerModelePharmacie } from "./models/Pharmacie.js";
import { creerPharmacieRoutes } from "./routes/pharmacieRoutes.js";

import { creerModeleOrdonnance } from "./models/Ordonnance.js";
import { creerOrdonnanceRoutes } from "./routes/ordonnanceRoutes.js";

export async function creerApp(db) {

    const app = express();

    app.use(cors({
        origin: [
            "http://localhost:5173",
            "https://aizon-frontend.vercel.app"
        ]
    }));

    // Autoriser la réception des données JSON
    app.use(express.json());

    // Initialiser les modèles
    const modeleUser = creerModeleUser(db);
    const modelePharmacie = creerModelePharmacie(db);
    const modeleOrdonnance = creerModeleOrdonnance(db);

    // Créer les index des utilisateurs
    await modeleUser.creerIndex();

    // Route de vérification du serveur
    app.get("/api/sante", (req, res) => {
        return res.status(200).json({
            message: "API AIZON opérationnelle !",
            ok: true
        });
    });

    // Routes d'authentification
    app.use("/api/auth", creerAuthRoutes(modeleUser));

    // Routes des pharmacies
    app.use(
        "/api/pharmacies",
        creerPharmacieRoutes(modelePharmacie)
    );

    // Routes des ordonnances
    app.use("/api/ordonnances", creerOrdonnanceRoutes(
        modeleOrdonnance,
        modelePharmacie,
        modeleUser
    ));

    // Gestion des erreurs d'envoi de fichiers
    app.use((erreur, req, res, next) => {

        if (erreur instanceof Error) {
            console.error("Erreur serveur :", erreur.message);
        }

        if (erreur.code === "LIMIT_FILE_COUNT") {
            return res.status(400).json({
                message: "Vous ne pouvez pas envoyer plus de 10 photos."
            });
        }

        if (erreur.message === "Seules les images sont autorisées.") {
            return res.status(400).json({
                message: erreur.message
            });
        }

        return res.status(500).json({
            message: "Une erreur est survenue lors du traitement de votre demande."
        });
    });

    // Gestion des routes inexistantes
    app.use((req, res) => {
        return res.status(404).json({
            erreur: "Route introuvable."
        });
    });

    return app;
}