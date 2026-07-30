<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; color: #222; }
        .container { padding: 20px; border: 1px solid #eee; border-radius: 8px; background: #fafafa; }
        .btn { display: inline-block; padding: 10px 20px; background: #007bff; color: #fff; border-radius: 4px; text-decoration: none; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Nouvel événement : {{ $evenement->titre }}</h2>
        <p>
            Bonjour,<br><br>
            Nous avons le plaisir de vous informer qu’un nouvel événement a été créé :
        </p>
        <ul>
            <li><strong>Titre :</strong> {{ $evenement->titre }}</li>
            <li><strong>Description :</strong> {{ $evenement->description }}</li>
            <li><strong>Date de début :</strong> {{ $evenement->date_debut }}</li>
            <li><strong>Date de fin :</strong> {{ $evenement->date_fin }}</li>
            <li><strong>Lieu :</strong> {{ $evenement->lieu }}</li>
        </ul>
        <p>
    
            Merci de bien vouloir confirmer votre réservation dès que possible.<br>
            <a href="{{ $confirmationUrl ?? '#' }}" class="btn">Confirmer ma réservation</a>
        </p>
        <p>
            Cordialement,<br>
            L’équipe organisation
        </p>
    </div>
</body>
</html>