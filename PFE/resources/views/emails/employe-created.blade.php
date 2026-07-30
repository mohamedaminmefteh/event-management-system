<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Création de compte employé</title>
    <style>
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background-color: #f6f8fa;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .container {
            background: #fff;
            max-width: 500px;
            margin: 40px auto;
            padding: 32px 28px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.07);
        }
        h2 {
            color: #0056b3;
            margin-top: 0;
        }
        .info {
            background: #f0f4f8;
            border-left: 4px solid #0056b3;
            padding: 12px 16px;
            margin: 18px 0;
            border-radius: 4px;
        }
        .footer {
            margin-top: 32px;
            font-size: 0.95em;
            color: #888;
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>Bienvenue chez nous !</h2>
        <p>Bonjour {{ $employe->prenom }} {{ $employe->nom }},</p>

        <p>Votre compte a été créé avec succès.</p>

        <div class="info">
            <strong>Identifiant :</strong> {{ $employe->mail }}<br>
            <strong>Mot de passe temporaire :</strong> {{ $password }}
        </div>

        <p>
            Merci de vous connecter et de changer votre mot de passe dès la première connexion pour garantir la sécurité de votre compte.
        </p>

        <div class="footer">
            Cordialement,<br>
            L’équipe RH
        </div>
    </div>
</body>
</html>