<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; color: #222; }
        .container { padding: 20px; border: 1px solid #eee; border-radius: 8px; background: #fafafa; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Annulation de réservation</h2>
        <p>
            Bonjour,<br><br>
            La réservation suivante a été annulée par l'utilisateur :
        </p>
        <ul>
            <li><strong>Employé :</strong> {{ $employe->prenom }} {{ $employe->nom }} ({{ $employe->mail }})</li>
            <li><strong>Événement :</strong> {{ $evenement->titre }}</li>
            <li><strong>Date de l'événement :</strong> {{ $evenement->date_debut }}</li>
            <li><strong>Motif d'annulation :</strong> {{ $motif }}</li>
        </ul>
        <p>
            Merci de prendre en compte cette annulation.<br>
            Cordialement,<br>
            Le système de gestion des événements
        </p>
    </div>
</body>
</html>