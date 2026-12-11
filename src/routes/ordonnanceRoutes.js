import express from "express";
import { creerOrdonnanceController } from "../controllers/ordonnanceController.js";
import { verifierToken } from "../middlewares/authMiddleware.js";
import { envoyerPhotos } from "../middlewares/uploadMiddleware.js";

export function creerOrdonnanceRoutes(modeleOrdonnance, modelePharmacie, modeleUser) {

    const router = express.Router();

    const ordonnanceController = creerOrdonnanceController(
        modeleOrdonnance,
        modelePharmacie,
        modeleUser
    );

    // Envoyer une ordonnance
    router.post(
        "/",
        verifierToken,
        envoyerPhotos,
        ordonnanceController.envoyerOrdonnance
    );

    // Historique du patient
    router.get(
        "/mes-ordonnances",
        verifierToken,
        ordonnanceController.mesOrdonnances
    );

    // Ordonnances destinées à la pharmacie du pharmacien connecté
    router.get(
        "/pharmacien",
        verifierToken,
        ordonnanceController.ordonnancesPharmacie
    );

    // Consulter une photo d'ordonnance (patient ou pharmacien autorisé)
    router.get(
        "/:id/photos/:filename",
        verifierToken,
        ordonnanceController.afficherPhotoOrdonnance
    );

    return router;
}