import { ObjectId } from "mongodb";

export function creerModeleOrdonnance(db) {

    const ordonnances = db.collection("ordonnances");

    // Enregistrer une nouvelle ordonnance
    async function creerOrdonnance(ordonnance) {
        return await ordonnances.insertOne(ordonnance);
    }

    // Retrouver les ordonnances d'un patient
    async function trouverParPatient(patientId) {

        return await ordonnances.find({
            patientId: new ObjectId(patientId)
        }).sort({
            createdAt: -1
        }).toArray();

    }


    // Retrouver les ordonnances destinées à une pharmacie
    async function trouverParPharmacie(pharmacieId) {

        if (!ObjectId.isValid(pharmacieId)) {
            return [];
        }

        return await ordonnances.find({
            pharmaciesIds: new ObjectId(pharmacieId)
        }).sort({
            createdAt: -1
        }).toArray();

    }


    // Retrouver une ordonnance par son identifiant
    async function trouverParId(id) {

        if (!ObjectId.isValid(id)) {
            return null;
        }

        return await ordonnances.findOne({
            _id: new ObjectId(id)
        });
    }

    // Modifier une ordonnance
    async function modifierOrdonnance(id, modifications) {

        return await ordonnances.updateOne(
            { _id: new ObjectId(id) },
            { $set: modifications }
        );

    }

    return {
        creerOrdonnance,
        trouverParPatient,
        trouverParPharmacie,
        trouverParId,
        modifierOrdonnance
    };
}