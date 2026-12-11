import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Créer le contrôleur d'authentification
export function creerAuthController(modeleUser) {

    // AFFICHER LE PROFIL DE L'UTILISATEUR
    function profil(req, res) {
        return res.status(200).json({
            message: "Profil récupéré avec succès.",
            utilisateur: req.utilisateur
        });
    }

    // GÉNÉRER UN TOKEN JWT
    function genererToken(utilisateur) {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET est absent du fichier .env");
        }

        return jwt.sign(
            {
                userId: utilisateur._id.toString(),
                role: utilisateur.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );
    }

    // INSCRIPTION
    async function inscription(req, res) {
        try {
            const { nom, email, telephone, motDePasse, role } = req.body || {};

            // Vérifier les champs obligatoires
            if (!nom || !email || !telephone || !motDePasse) {
                return res.status(400).json({
                    message: "Tous les champs sont obligatoires."
                });
            }

            if (
                typeof nom !== "string" ||
                typeof email !== "string" ||
                typeof telephone !== "string" ||
                typeof motDePasse !== "string"
            ) {
                return res.status(400).json({
                    message: "Format des informations invalide."
                });
            }

            // Vérifier le mot de passe
            if (motDePasse.length < 8) {
                return res.status(400).json({
                    message: "Le mot de passe doit contenir au moins 8 caractères."
                });
            }

            // Vérifier le rôle
            const roleUtilisateur = role || "patient";

            if (!["patient", "pharmacien"].includes(roleUtilisateur)) {
                return res.status(400).json({
                    message: "Rôle invalide."
                });
            }

            const nomNormalise = nom.trim();
            const emailNormalise = email.trim().toLowerCase();
            const telephoneNormalise = telephone.trim();

            if (!nomNormalise || !emailNormalise || !telephoneNormalise) {
                return res.status(400).json({
                    message: "Les informations ne peuvent pas être vides."
                });
            }

            // Vérifier si l'email existe
            const utilisateurExistant = await modeleUser.trouverParEmail(emailNormalise);

            if (utilisateurExistant) {
                return res.status(409).json({
                    message: "Cette adresse email est déjà utilisée."
                });
            }

            // Vérifier si le téléphone existe
            const telephoneExistant = await modeleUser.trouverParTelephone(telephoneNormalise);

            if (telephoneExistant) {
                return res.status(409).json({
                    message: "Ce numéro de téléphone est déjà utilisé."
                });
            }

            // Crypter le mot de passe
            const motDePasseCrypte = await bcrypt.hash(motDePasse, 10);

            // Préparer les données
            const nouvelUtilisateur = {
                nom: nomNormalise,
                email: emailNormalise,
                telephone: telephoneNormalise,
                motDePasse: motDePasseCrypte,
                role: roleUtilisateur,
                createdAt: new Date()
            };

            // Enregistrer dans MongoDB
            const resultat = await modeleUser.creerUtilisateur(nouvelUtilisateur);

            return res.status(201).json({
                message: "Inscription réussie !",
                utilisateur: {
                    id: resultat.insertedId,
                    nom: nouvelUtilisateur.nom,
                    email: nouvelUtilisateur.email,
                    telephone: nouvelUtilisateur.telephone,
                    role: nouvelUtilisateur.role
                }
            });

        } catch (erreur) {
            if (erreur.code === 11000) {
                return res.status(409).json({
                    message: "Cet email ou ce numéro de téléphone est déjà utilisé."
                });
            }

            console.error("Erreur inscription :", erreur);

            return res.status(500).json({
                message: "Une erreur est survenue pendant l'inscription."
            });
        }
    }

    // CONNEXION
    async function connexion(req, res) {
        try {
            const { email, motDePasse } = req.body || {};

            // Vérifier les champs
            if (
                typeof email !== "string" ||
                typeof motDePasse !== "string" ||
                !email.trim() ||
                !motDePasse
            ) {
                return res.status(400).json({
                    message: "L'email et le mot de passe sont obligatoires."
                });
            }

            // Rechercher l'utilisateur
            const utilisateur = await modeleUser.trouverParEmail(
                email.trim().toLowerCase()
            );

            if (!utilisateur) {
                return res.status(401).json({
                    message: "Email ou mot de passe incorrect."
                });
            }

            // Vérifier le mot de passe
            const motDePasseValide = await bcrypt.compare(
                motDePasse,
                utilisateur.motDePasse
            );

            if (!motDePasseValide) {
                return res.status(401).json({
                    message: "Email ou mot de passe incorrect."
                });
            }

            // Générer le token
            const token = genererToken(utilisateur);

            return res.status(200).json({
                message: "Connexion réussie !",
                token,
                utilisateur: {
                    id: utilisateur._id,
                    nom: utilisateur.nom,
                    email: utilisateur.email,
                    telephone: utilisateur.telephone,
                    role: utilisateur.role
                }
            });

        } catch (erreur) {
            console.error("Erreur connexion :", erreur);

            return res.status(500).json({
                message: "Une erreur est survenue pendant la connexion."
            });
        }
    }

    // RETOURNER LES FONCTIONS
    return {
        inscription,
        connexion,
        profil
    };
}