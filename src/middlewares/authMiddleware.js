import jwt from "jsonwebtoken";

// Vérifier si l'utilisateur est connecté
export function verifierToken(req, res, next) {

    // Récupérer le token dans les headers
    const authorization = req.headers.authorization;

    // Vérifier la présence du token
    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Accès refusé. Vous devez être connecté."
        });
    }

    // Extraire le token
    const token = authorization.slice(7).trim();

    if (!token) {
        return res.status(401).json({
            message: "Token manquant."
        });
    }

    try {
        // Vérifier le secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET absent du fichier .env");
        }

        // Vérifier le token JWT
        const utilisateur = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Transmettre les informations
        req.utilisateur = utilisateur;

        // Autoriser l'accès
        next();

    } catch (erreur) {
        console.error("Erreur JWT :", erreur.name);
        console.error("Détail :", erreur.message);

        return res.status(401).json({
            message: "Token invalide ou expiré."
        });
    }
}