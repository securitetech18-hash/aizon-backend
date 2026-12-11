import { ObjectId } from "mongodb";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Récupérer le chemin du dossier actuel
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Chemin du dossier contenant les photos
const dossierOrdonnances = path.resolve(
    __dirname,
    "../../uploads/ordonnances"
);

export function creerOrdonnanceController(modeleOrdonnance, modelePharmacie, modeleUser) {

    // ENVOYER UNE ORDONNANCE
    async function envoyerOrdonnance(req, res) {

        try {

            console.log("Nombre de photos reçues :", req.files?.length);

            console.log(
                "Fichiers reçus :",
                req.files?.map(fichier => fichier.originalname)
            );

            // Vérifier que l'utilisateur est un patient
            if (req.utilisateur.role !== "patient") {
                return res.status(403).json({
                    message: "Seuls les patients peuvent envoyer une ordonnance."
                });
            }

            // Vérifier la présence des photos
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    message: "Veuillez ajouter au moins une photo."
                });
            }

            // Récupérer les pharmacies et le consentement
            const { pharmaciesIds, consentement } = req.body;

            if (consentement !== "true") {
                return res.status(400).json({
                    message: "Votre consentement est obligatoire."
                });
            }

            let listePharmacies;

            try {
                listePharmacies = JSON.parse(pharmaciesIds);
            } catch {
                return res.status(400).json({
                    message: "La liste des pharmacies est invalide."
                });
            }

            if (
                !Array.isArray(listePharmacies) ||
                listePharmacies.length === 0
            ) {
                return res.status(400).json({
                    message: "Veuillez choisir au moins une pharmacie."
                });
            }

            // Vérifier les identifiants des pharmacies
            if (!listePharmacies.every(id => ObjectId.isValid(id))) {
                return res.status(400).json({
                    message: "Un identifiant de pharmacie est invalide."
                });
            }

            const pharmacies = await Promise.all(
                listePharmacies.map(id =>
                    modelePharmacie.trouverParId(new ObjectId(id))
                )
            );

            if (pharmacies.some(pharmacie => !pharmacie)) {
                return res.status(404).json({
                    message: "Une pharmacie sélectionnée est introuvable."
                });
            }

            // Préparer les informations des photos
            const photos = req.files.map(fichier => ({
                nom: fichier.filename,
                chemin: path.posix.join(
                    "uploads",
                    "ordonnances",
                    fichier.filename
                ),
                type: fichier.mimetype,
                taille: fichier.size
            }));

            // Préparer l'ordonnance
            const nouvelleOrdonnance = {
                patientId: new ObjectId(req.utilisateur.userId),

                pharmaciesIds: listePharmacies.map(
                    id => new ObjectId(id)
                ),

                photos,

                consentement: true,

                statut: "Envoyée",

                createdAt: new Date()
            };

            // Enregistrer dans MongoDB
            const resultat = await modeleOrdonnance.creerOrdonnance(
                nouvelleOrdonnance
            );

            return res.status(201).json({
                message: "Votre ordonnance a été envoyée avec succès.",
                ordonnance: {
                    id: resultat.insertedId,
                    statut: nouvelleOrdonnance.statut,
                    nombrePhotos: photos.length
                }
            });

        } catch (erreur) {

            // Supprimer les photos si l'enregistrement échoue
            if (req.files) {
                await Promise.all(
                    req.files.map(fichier =>
                        fs.unlink(fichier.path).catch(() => { })
                    )
                );
            }

            console.error("Erreur envoi ordonnance :", erreur);

            return res.status(500).json({
                message: "Une erreur est survenue pendant l'envoi."
            });
        }
    }


    // AFFICHER LES ORDONNANCES DU PATIENT CONNECTÉ
    async function mesOrdonnances(req, res) {

        try {

            // Vérifier le rôle
            if (req.utilisateur.role !== "patient") {
                return res.status(403).json({
                    message: "Accès réservé aux patients."
                });
            }

            // Récupérer les ordonnances du patient
            const ordonnances = await modeleOrdonnance.trouverParPatient(
                req.utilisateur.userId
            );

            return res.status(200).json({
                message: "Historique des ordonnances récupéré avec succès.",
                nombre: ordonnances.length,
                ordonnances
            });

        } catch (erreur) {

            console.error("Erreur historique ordonnances :", erreur);

            return res.status(500).json({
                message: "Impossible de récupérer votre historique."
            });
        }
    }

    // AFFICHER LES ORDONNANCES DESTINÉES AU PHARMACIEN CONNECTÉ
    async function ordonnancesPharmacie(req, res) {

        try {

            // Vérifier que l'utilisateur est un pharmacien
            if (req.utilisateur.role !== "pharmacien") {
                return res.status(403).json({
                    message: "Accès réservé aux pharmaciens."
                });
            }

            // Récupérer le compte du pharmacien dans MongoDB
            const pharmacien = await modeleUser.trouverParId(
                req.utilisateur.userId
            );

            // Vérifier que le pharmacien est associé à une pharmacie
            if (!pharmacien || !pharmacien.pharmacieId) {
                return res.status(403).json({
                    message: "Aucune pharmacie n'est associée à ce compte."
                });
            }

            // Vérifier que la pharmacie existe
            const pharmacie = await modelePharmacie.trouverParId(
                pharmacien.pharmacieId
            );

            if (!pharmacie) {
                return res.status(404).json({
                    message: "La pharmacie associée est introuvable."
                });
            }

            // Récupérer uniquement les ordonnances de cette pharmacie
            const ordonnances = await modeleOrdonnance.trouverParPharmacie(
                pharmacien.pharmacieId.toString()
            );

            return res.status(200).json({
                message: "Ordonnances de la pharmacie récupérées avec succès.",
                pharmacie: pharmacie.nom,
                nombre: ordonnances.length,
                ordonnances
            });

        } catch (erreur) {

            console.error("Erreur ordonnances pharmacien :", erreur);

            return res.status(500).json({
                message: "Impossible de récupérer les ordonnances."
            });
        }
    }


    // AFFICHER UNE PHOTO D'ORDONNANCE
    async function afficherPhotoOrdonnance(req, res) {

        try {

            const { id, filename } = req.params;

            // Vérifier l'identifiant de l'ordonnance
            if (!ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: "Identifiant d'ordonnance invalide."
                });
            }

            // Récupérer l'ordonnance
            const ordonnance = await modeleOrdonnance.trouverParId(id);

            if (!ordonnance) {
                return res.status(404).json({
                    message: "Ordonnance introuvable."
                });
            }

            // Vérifier que la photo appartient à cette ordonnance
            const photo = ordonnance.photos.find(
                element => element.nom === filename
            );

            if (!photo) {
                return res.status(404).json({
                    message: "Photo introuvable."
                });
            }

            // Vérifier les droits d'accès
            let autorise = false;

            // Cas 1 : le patient consulte sa propre ordonnance
            if (req.utilisateur.role === "patient") {

                autorise =
                    ordonnance.patientId.toString() ===
                    req.utilisateur.userId;
            }

            // Cas 2 : le pharmacien consulte une ordonnance qui lui est destinée
            else if (req.utilisateur.role === "pharmacien") {

                const pharmacien = await modeleUser.trouverParId(
                    req.utilisateur.userId
                );

                if (pharmacien && pharmacien.pharmacieId) {

                    autorise = ordonnance.pharmaciesIds.some(
                        pharmacieId =>
                            pharmacieId.toString() ===
                            pharmacien.pharmacieId.toString()
                    );
                }
            }

            if (!autorise) {
                return res.status(403).json({
                    message: "Vous n'avez pas accès à cette photo."
                });
            }

            // Construire le chemin sécurisé de la photo
            const cheminPhoto = path.resolve(
                dossierOrdonnances,
                path.basename(photo.nom)
            );

            // Vérifier que le fichier existe
            await fs.access(cheminPhoto);

            // Envoyer la photo au navigateur
            return res.type(photo.type).sendFile(cheminPhoto);

        } catch (erreur) {

            if (erreur.code === "ENOENT") {
                return res.status(404).json({
                    message: "Le fichier photo n'existe plus sur le serveur."
                });
            }

            console.error("Erreur affichage photo :", erreur);

            return res.status(500).json({
                message: "Impossible d'afficher cette photo."
            });
        }
    }



    // RETOURNER LES FONCTIONS
    return {
        envoyerOrdonnance,
        mesOrdonnances,
        ordonnancesPharmacie,
        afficherPhotoOrdonnance
    };
}