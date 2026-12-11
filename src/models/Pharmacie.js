export function creerModelePharmacie(db) {

    // Récupérer la collection des pharmacies
    const pharmacies = db.collection("pharmacies");

    // Récupérer toutes les pharmacies
    async function trouverToutes() {
        return await pharmacies.find({}).toArray();
    }

    // Rechercher une pharmacie par son identifiant
    async function trouverParId(id) {
        return await pharmacies.findOne({ _id: id });
    }

    // Rechercher une pharmacie par son nom
    async function rechercherParNom(nom) {
        return await pharmacies.find({
            nom: { $regex: nom, $options: "i" }
        }).toArray();
    }

    // Retourner les fonctions
    return {
        trouverToutes,
        trouverParId,
        rechercherParNom
    };
}