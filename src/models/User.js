import { ObjectId } from "mongodb";

export function creerModeleUser(db) {

  const collection = db.collection("users");

  // Créer les index uniques
  async function creerIndex() {
    await collection.createIndex(
      { email: 1 },
      { unique: true }
    );

    await collection.createIndex(
      { telephone: 1 },
      { unique: true }
    );
  }

  // Enregistrer un nouvel utilisateur
  async function creerUtilisateur(utilisateur) {
    return await collection.insertOne(utilisateur);
  }

  // Rechercher par email
  async function trouverParEmail(email) {
    return await collection.findOne({ email });
  }

  // Rechercher par téléphone
  async function trouverParTelephone(telephone) {
    return await collection.findOne({ telephone });
  }

  // Rechercher par identifiant
  async function trouverParId(id) {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    return await collection.findOne({
      _id: new ObjectId(id)
    });
  }


  // Rattacher un pharmacien à une pharmacie
  async function rattacherPharmacie(utilisateurId, pharmacieId) {

    if (
      !ObjectId.isValid(utilisateurId) ||
      !ObjectId.isValid(pharmacieId)
    ) {
      return null;
    }

    return await collection.updateOne(
      {
        _id: new ObjectId(utilisateurId),
        role: "pharmacien"
      },
      {
        $set: {
          pharmacieId: new ObjectId(pharmacieId)
        }
      }
    );
  }


  return {
    creerIndex,
    creerUtilisateur,
    trouverParEmail,
    trouverParTelephone,
    trouverParId,
    rattacherPharmacie
  };
}