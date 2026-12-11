import express from "express";
import { creerPharmacieController } from "../controllers/pharmacieController.js";

export function creerPharmacieRoutes(modelePharmacie) {

    const router = express.Router();

    // Créer le contrôleur
    const pharmacieController =
        creerPharmacieController(modelePharmacie);

    // Afficher toutes les pharmacies
    router.get("/", pharmacieController.afficherPharmacies);

    // Rechercher une pharmacie par son nom
    router.get("/recherche", pharmacieController.rechercherPharmacie);

    // Afficher les détails d'une pharmacie
    router.get("/:id", pharmacieController.afficherPharmacie);

    return router;
}