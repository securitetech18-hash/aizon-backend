import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Récupérer le chemin du dossier actuel
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Créer le dossier de stockage des ordonnances
const dossierOrdonnances = path.resolve(
    __dirname,
    "../../uploads/ordonnances"
);

fs.mkdirSync(dossierOrdonnances, { recursive: true });

// Définir où et comment enregistrer les photos
const stockage = multer.diskStorage({

    destination: (req, fichier, callback) => {
        callback(null, dossierOrdonnances);
    },

    filename: (req, fichier, callback) => {

        const extension = path.extname(fichier.originalname).toLowerCase();

        const nomUnique =
            `ordonnance-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        callback(null, nomUnique);
    }
});

// Configurer Multer
const upload = multer({

    storage: stockage,

    fileFilter: (req, fichier, callback) => {

        if (!fichier.mimetype.startsWith("image/")) {
            return callback(
                new Error("Seules les images sont autorisées.")
            );
        }

        callback(null, true);
    },

    limits: {
        files: 10
    }
});

// Autoriser plusieurs photos
export const envoyerPhotos = upload.array("photos", 10);