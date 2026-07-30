<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; color: #222; }
        .container { padding: 20px; border: 1px solid #eee; border-radius: 8px; background: #fafafa; }
        .map-btn { display: inline-block; padding: 12px 28px; background: #28a745; color: #fff; border-radius: 5px; text-decoration: none; font-weight: 600; font-size: 16px; margin-top: 10px;}
    </style>
</head>
<body>
    <div class="container">
        <h2>Emplacement de l'événement : {{ $evenement->titre }}</h2>
        <p>
            Bonjour,<br><br>
            Vous pouvez consulter l'emplacement de l'événement en cliquant sur le bouton ci-dessous :
        </p>
        @if(isset($evenement->latitude) && isset($evenement->longitude))
            <a href="https://www.google.com/maps/search/?api=1&query={{ $evenement->latitude }},{{ $evenement->longitude }}" class="map-btn" target="_blank">
                Ouvrir l'emplacement sur Google Maps
            </a>
        @else
            <p>Coordonnées non disponibles.</p>
        @endif
        <p style="margin-top: 32px;">
            Cordialement,<br>
            L’équipe organisation
        </p>
    </div>
</body>
</html>