# 🧪 GUIDE DE VÉRIFICATION DES CORRECTIONS

## 1️⃣ VÉRIFIER LES MIGRATIONS

```bash
# Exécuter toutes les migrations
php artisan migrate

# Vérifier le statut
php artisan migrate:status

# Voir les colonnes créées dans la base de données
php artisan tinker
>>> \DB::select("DESCRIBE reservations;")
>>> \DB::select("DESCRIBE employes;")
>>> \DB::select("DESCRIBE evenements;")
```

**Colonnes à Vérifier dans `reservations`**:
- ✅ evenement_id (foreign key)
- ✅ employe_id (foreign key)
- ✅ avec_famille (boolean)
- ✅ prenom_partenaire (string)
- ✅ nom_partenaire (string)
- ✅ cin_partenaire (string)
- ✅ nombre_enfants (integer)
- ✅ ages_enfants (json)
- ✅ statut (string, default='CONFIRMEE')

**Colonnes à Vérifier dans `employes`**:
- ✅ password (string, nullable)

**Colonnes à Vérifier dans `evenements`**:
- ✅ categorie (string, nullable)
- ✅ image (string, nullable)
- ✅ latitude (decimal)
- ✅ longitude (decimal)
- ✅ photos (json)

---

## 2️⃣ TESTER LES ENDPOINTS API

### **Test 1: Créer un Événement** ✅
Vérifier que l'email est envoyé à TOUS les employés, pas juste un.

```bash
curl -X POST http://localhost:8000/api/evenements \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Test Event",
    "description": "Description test",
    "date_debut": "2026-07-15 10:00:00",
    "date_fin": "2026-07-15 18:00:00",
    "lieu": "Paris",
    "local": "Sfax",
    "capacite": 100,
    "statut": "planifier",
    "categorie": "reunion"
  }'
```

**Vérifier**:
- ✅ Réponse 201 (Created)
- ✅ Event créé avec toutes les colonnes
- ✅ Mails envoyés à tous les employés (check `storage/logs/laravel.log`)

---

### **Test 2: Créer un Employé avec Mot de Passe** ✅

```bash
curl -X POST http://localhost:8000/api/employes \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Dupont",
    "prenom": "Jean",
    "date_de_naissance": "1990-05-10",
    "telephone": "06123456789",
    "mail": "jean@example.com",
    "local": "Sfax",
    "departement": "IT",
    "situation": "celibataire",
    "statut": "actif",
    "password": "SecurePassword123"
  }'
```

**Vérifier**:
- ✅ Réponse 201 (Created)
- ✅ Employé créé avec password
- ✅ Email envoyé avec credentials

---

### **Test 3: Réserver une Place** ✅

```bash
curl -X POST http://localhost:8000/api/reservations/reserver \
  -H "Content-Type: application/json" \
  -d '{
    "evenement_id": 1,
    "employe_id": 1,
    "avec_famille": true,
    "prenom_partenaire": "Marie",
    "nom_partenaire": "Dupont",
    "cin_partenaire": "12345678",
    "nombre_enfants": 2,
    "ages_enfants": [5, 8]
  }'
```

**Vérifier**:
- ✅ Réponse 201 (Created)
- ✅ Vérifie la capacité (ne surcharge pas)
- ✅ Statut par défaut = "CONFIRMEE"

---

### **Test 4: Annuler une Réservation** ✅

```bash
curl -X PUT http://localhost:8000/api/reservations/annuler \
  -H "Content-Type: application/json" \
  -d '{
    "evenement_id": 1,
    "employe_id": 1
  }'
```

**Vérifier**:
- ✅ Fonction s'appelle bien `annuler()` (pas `annulerr()`)
- ✅ Réservation supprimée
- ✅ Réponse 200 (OK)

---

### **Test 5: Récupérer le Taux de Remplissage** ⚡

```bash
curl http://localhost:8000/api/evenement/taux-remplissage
```

**Vérifier**:
- ✅ Réponse rapide (< 1 seconde même avec 1000 événements)
- ✅ Format JSON correct:
```json
[
  {
    "evenement_id": 1,
    "titre": "Test Event",
    "capacite": 100,
    "participants": 15,
    "taux_remplissage": "15 %"
  }
]
```
- ✅ Pas de lenteur due à N+1 queries

---

### **Test 6: Récupérer les Photos d'un Événement** ✅

```bash
# Cas 1: Événement avec photos
curl http://localhost:8000/api/evenements/1/photos

# Cas 2: Événement sans photos
curl http://localhost:8000/api/evenements/2/photos
```

**Vérifier**:
- ✅ Cas 1: Retourne array avec photos
- ✅ Cas 2: Retourne array VIDE (jamais null)
- ✅ Format JSON:
```json
{
  "message": "Photos récupérées avec succès",
  "photos": []  // ou ["path/to/photo.jpg", ...]
}
```

---

### **Test 7: Routes Correctement Ordonnées** ✅

```bash
# Ces routes doivent marcher APRÈS les fixes
curl http://localhost:8000/api/evenements/remplacer
curl http://localhost:8000/api/evenements/1

# Ne confond pas /remplacer avec un ID
```

**Vérifier**:
- ✅ `/evenements/remplacer` retourne 200 (fonctionne)
- ✅ `/evenements/1` retourne 200 (fonctionne)
- ✅ Pas d'erreur 404

---

### **Test 8: Validation des Dates** ✅

```bash
# Test 1: date_fin = date_debut (devrait fonctionner)
curl -X POST http://localhost:8000/api/evenements \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Same Day Event",
    "description": "Test",
    "date_debut": "2026-07-15 10:00:00",
    "date_fin": "2026-07-15 10:00:00",
    ...
  }'

# Test 2: date_fin < date_debut (devrait échouer)
curl -X POST http://localhost:8000/api/evenements \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Invalid",
    "description": "Test",
    "date_debut": "2026-07-15 18:00:00",
    "date_fin": "2026-07-15 10:00:00",  # AVANT date_debut!
    ...
  }'
```

**Vérifier**:
- ✅ Test 1: Accepté (200 ou 201)
- ✅ Test 2: Rejeté (422 Unprocessable Entity)

---

## 3️⃣ VÉRIFIER LA PERFORMANCE

### Avant les optimisations:
```bash
time php artisan tinker
>>> \App\Http\Controllers\EvenementController::getTauxRemplissage() # LENT 🐌
# ~500-1000ms pour 100 événements
```

### Après les optimisations:
```bash
time php artisan tinker
>>> Evenement::with('reservations')->get() # RAPIDE ⚡
# ~10-50ms pour 100 événements
```

**Vérifier**:
- ✅ Requête BD utilise eager loading
- ✅ Pas de N+1 queries en logs
- ✅ Performance améliorée 10-100x

---

## 4️⃣ LOGS À CONSULTER

```bash
# Voir les logs Laravel
tail -f storage/logs/laravel.log

# Vérifier l'envoi des emails
grep -i "mail\|email" storage/logs/laravel.log

# Vérifier les erreurs DB
grep -i "error\|exception" storage/logs/laravel.log
```

---

## 5️⃣ CHECKLIST FINALE

- [ ] Migrations exécutées avec succès
- [ ] Colonnes vérifiées dans la BD
- [ ] Email test envoyé à tous les employés (pas juste un)
- [ ] Employé créé avec mot de passe
- [ ] Réservation créée et annulée
- [ ] Taux de remplissage rapide
- [ ] Photos endpoint retourne array vide (jamais null)
- [ ] Routes `/evenements/remplacer` et `/evenements/{id}` fonctionnent
- [ ] Validation des dates correcte
- [ ] Pas d'erreurs dans les logs

---

## 🆘 EN CAS DE PROBLÈME

### Erreur: "SQLSTATE[42S22]: Column not found"
```bash
# Solution: Exécuter les migrations
php artisan migrate --force
```

### Erreur: "Call to undefined method annulerr()"
```bash
# Solution: La fonction est renommée en 'annuler()'
# Vérifiez que le controller a été modifié
grep "public function annuler" app/Http/Controllers/ReservationController.php
```

### Emails ne sont pas envoyés
```bash
# Solution: Vérifiez la configuration mail
cat .env | grep MAIL

# Vérifier les logs
tail -f storage/logs/laravel.log
```

### Taux de remplissage très lent
```bash
# Vérifiez que l'eager loading est utilisé
grep "with('reservations')" app/Http/Controllers/EvenementController.php
```

---

✅ **Tous les tests à faire pour valider les corrections**
