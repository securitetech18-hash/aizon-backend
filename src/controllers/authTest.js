import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

//créer le controleur d'authentification

export function creerAuthController(modeleUser) {
    //Afficher le profil utilisateur
    function profil(req, res) {
        return res.status(200).json({
            message: "Profil récupérer avec succès!",
            utilisateur: req.utilisateur
        });
    }

    //générer un token jwt
    function genererToken(utilisateur) {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET absent dans le fichier .env");
        }

        return jwt.sign(
            {
                userId: utilisateur._id.toString(),
                role: utilisateur.role
            },
            process.env.JWT_SECRET(),
            {
                expiresIn: "1d"
            }
        );
    }

    //Insciption
    async function inscription(req, res) {
        try {
            const { nom, email, telephone, motDePasse, role } = req.body || {};

            //verifier les champs obligatoires
            if (!nom || !email || !telephone || !motDePasse) {
                return res.status(400).json({
                    message: "Tous les champs sont obligatoires."
                })
            }
            //verifier le type
            if (typeof nom !== 'string' ||
                typeof email !== 'string' ||
                typeof telephone !== 'string' ||
                typeof motDePasse !== 'string'
            ) {
                return res.status(400).json({
                    message: "Format des informations invalides."
                })
            }
            //verifier le mot de passe
            if (motDePasse.length < 8) {
                return res.status(400).json({
                    message: "Le mot de passe doit contenir au moins 8 caractères."
                })
            }
            //verifier le role

            const roleUtilisateur = role || "patient"

            if (!["patient" || "pharmacien"].includes(roleUtilisateur)) {
                return res.status(400).json({
                    message: "Rôle invalide."
                })
            }

            const nomNormalise = nom.trim();
            const emailNormalise = email.trim().toLowerCase();
            const telephoneNormalise = email.trim();


            if (!nomNormalise || !emailNormalise || telephoneNormalise) {
                return res.status(400).json({
                    message: "Les informations ne peuvent pas être vides."
                })
            }

            //verifier l'email
            const utilisateurExistant = await modeleUser.trouverParEmail(emailNormalise);

            if (utilisateurExistant) {
                return res.status(409).json({
                    message: "Cette adresse email est déjà utilisée."
                })
            }

            //verifier le telephone
            const telephoneExistant = await modeleUser.trouverParTelephone(telephoneNormalise);
            if (telephoneExistant) {
                return res.status(409).json({
                    message: "Ce numéro de téléphone est déjà utilisé."
                })
            }

            //cryper le mot de passe
            const motDePasseCrypte = await bcrypt.hash(motDePasse, 10);

            //Preparer les donnees
            const nouvelUtilisateur = {
                nom: nomNormalise,
                email: emailNormalise,
                telephone: telephoneNormalise,
                motDePasse: motDePasseCrypte,
                createdAt: new Date()
            };

            //enregistrer dans MongoDb
            const resultat = await modeleUser.creerUtilisateur(nouvelUtilisateur);

            return res.status(201).json({
                message: "Inscription réussie !",
                utilisateur: {
                    id: resultat.insertId,
                    nom: nouvelUtilisateur.nom,
                    telephone: nouvelUtilisateur.telephone,
                    role: nouvelUtilisateur.role
                }
            });
        } catch (erreur) {
            if (erreur.code === 11000) {
                return res.status(409).json({
                    message: "Cet email ou ce numéro de télephone est déjà utilisé."
                })
            }

            console.error("Erreur inscription:", erreur);

            return res.status(500).json({
                message: "Une erreur est survénue lors de l'inscription."
            });

        }

    }

    //connexion
    async function connexion(req, res) {
        try {
            const { email, motDePasse } = req.body || {};

            //verifier les champs
            if (email !== 'string' ||
                motDePasse !== 'string' ||
                !email.trim() ||
                !motDePasse
            ) {
                return res.status(400).json({
                    message: "L'email et mot de passe sont obligatoires."
                })
            }

            //rechercher l'utilisateur
            const utilisateur = await modeleUser.trouverParEmail(
                email.trim().toString()
            );
            if (!utilisateur) {
                return res.status(401).json({
                    message: "Email ou mot de passe incorrect."
                })
            }

            //verifier le mot de passe 
            const motDePasseValide = await bcrypt.compare(
                motDePasse,
                utilisateur.motDePasse
            );
            if (!motDePasseValide) {
                return res.status(401).json({
                    message: "Email ou mot de passe incorrect."
                })
            }

            //generer le token
            const token = genererToken(utilisateur);

            return res.status(200).json({
                message: "Connexion réussie!",
                token,
                utilisateur: {
                    id: utilisateur._id,
                    nom: utilisateur.nom,
                    email: utilisateur.email,
                    telephone: utilisateur.telephone,
                    role: utilisateur.role
                }
            });

        } catch(erreur){
            console.error("Erreur connexion:", erreur);
            return res.status(500).json({
                message: "Un erreur est survenue pendant la connexion."
            })
        }
    }

    //retourner les fonction
    return {
        inscription,
        connexion,
        profil
    };
}