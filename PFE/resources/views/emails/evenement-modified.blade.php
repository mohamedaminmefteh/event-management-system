<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; color: #222; }
        .container { padding: 20px; border: 1px solid #eee; border-radius: 8px; background: #fafafa; }
        .btn { display: inline-block; padding: 10px 20px; background: #28a745; color: #fff; border-radius: 4px; text-decoration: none; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Événement modifié : {{ $evenement->titre }}</h2>
        <p>
            Bonjour,<br><br>
            Nous vous informons qu’un événement auquel vous êtes associé ou invité a été modifié. Voici les nouveaux détails de l’événement :
        </p>
        <ul>
            <li><strong>Titre :</strong> {{ $evenement->titre }}</li>
            <li><strong>Description :</strong> {{ $evenement->description }}</li>
            <li><strong>Date de début :</strong> {{ $evenement->date_debut }}</li>
            <li><strong>Date de fin :</strong> {{ $evenement->date_fin }}</li>
            <li><strong>Lieu :</strong> {{ $evenement->lieu }}</li>
            <li><strong>Statut :</strong> {{ $evenement->statut }}</li>
        </ul>
        <p>
            Vous pouvez consulter les détails ou confirmer vos réservations ci-dessous :<br>
            <a href="{{ $confirmationUrl ?? '#' }}" class="btn">Voir l’événement</a>
        </p>
        <p>
            Cordialement,<br>
            L’équipe organisation
        </p>
    </div>
</body>
</html>
