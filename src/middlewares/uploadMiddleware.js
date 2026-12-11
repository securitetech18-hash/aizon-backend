import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Vercel autorise l'écriture temporaire dans /tmp
const dossierOrdonnances = process.env.VERCEL === "1"
    ? "/tmp/ordonnances"
    : path.resolve(__dirname, "../../uploads/ordonnances");

const stockage = multer.diskStorage({
    destination: (req, fichier, callback) => {
        fs.mkdir(dossierOrdonnances, { recursive: true }, (erreur) => {
            callback(erreur, dossierOrdonnances);
        });
    },

    filename: (req, fichier, callback) => {
        const extension = path.extname(fichier.originalname).toLowerCase();
        const nomUnique =
            `ordonnance-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        callback(null, nomUnique);
    }
});

const upload = multer({
    storage: stockage,
    fileFilter: (req, fichier, callback) => {
        if (!fichier.mimetype.startsWith("image/")) {
            return callback(new Error("Seules les images sont autorisées."));
        }

        callback(null, true);
    },
    limits: { files: 10 }
});

export const envoyerPhotos = upload.array("photos", 10);