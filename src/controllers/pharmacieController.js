import { ObjectId } from "mongodb";

export function creerPharmacieController(modelePharmacie) {

    // AFFICHER TOUTES LES PHARMACIES
    async function afficherPharmacies(req, res) {
        try {
            const pharmacies = await modelePharmacie.trouverToutes();

            return res.status(200).json({
                message: "Liste des pharmacies récupérée avec succès.",
                nombre: pharmacies.length,
                pharmacies
            });

        } catch (erreur) {
            console.error("Erreur affichage pharmacies :", erreur);

            return res.status(500).json({
                message: "Impossible de récupérer les pharmacies."
            });
        }
    }

    // AFFICHER LES DÉTAILS D'UNE PHARMACIE
    async function afficherPharmacie(req, res) {
        try {
            const { id } = req.params;

            if (!ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: "Identifiant de pharmacie invalide."
                });
            }

            const pharmacie = await modelePharmacie.trouverParId(
                new ObjectId(id)
            );

            if (!pharmacie) {
                return res.status(404).json({
                    message: "Pharmacie introuvable."
                });
            }

            return res.status(200).json({
                message: "Pharmacie récupérée avec succès.",
                pharmacie
            });

        } catch (erreur) {
            console.error("Erreur détails pharmacie :", erreur);

            return res.status(500).json({
                message: "Impossible de récupérer cette pharmacie."
            });
        }
    }

    // RECHERCHER UNE PHARMACIE PAR SON NOM
    async function rechercherPharmacie(req, res) {
        try {
            const { nom } = req.query;

            if (typeof nom !== "string" || !nom.trim()) {
                return res.status(400).json({
                    message: "Veuillez saisir le nom de la pharmacie."
                });
            }

            const pharmacies = await modelePharmacie.rechercherParNom(
                nom.trim()
            );

            return res.status(200).json({
                message: "Recherche effectuée avec succès.",
                nombre: pharmacies.length,
                pharmacies
            });

        } catch (erreur) {
            console.error("Erreur recherche pharmacie :", erreur);

            return res.status(500).json({
                message: "Impossible d'effectuer la recherche."
            });
        }
    }

    return {
        afficherPharmacies,
        afficherPharmacie,
        rechercherPharmacie
    };
}