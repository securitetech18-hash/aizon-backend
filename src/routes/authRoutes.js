import express from "express";
import { creerAuthController } from "../controllers/authController.js";
import { verifierToken } from "../middlewares/authMiddleware.js";

export function creerAuthRoutes(modeleUser) {

    const router = express.Router();

    // Créer le contrôleur d'authentification
    const authController = creerAuthController(modeleUser);

    // Inscription
    router.post("/inscription", authController.inscription);

    // Connexion
    router.post("/connexion", authController.connexion);

    // Profil (route protégée)
    router.get("/profil", verifierToken, authController.profil);

    return router;
}