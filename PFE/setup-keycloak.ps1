# Script pour configurer le client secret Keycloak
# Remplacez ADMIN_PASS par le mot de passe admin du realm master Keycloak (par défaut: 0000)

# Configuration
$KEYCLOAK_URL = "http://localhost:8180"
$ADMIN_USER = "admin"
$ADMIN_PASS = "0000"  # Remplacez par votre mot de passe admin master
$REALM = "PFE"
$CLIENT_ID = "asm"
$CLIENT_SECRET = "2sf83JR9MIP8fnCgl6yVUmV4NCNtRAvO"  # Secret de votre .env

Write-Host "========================================" -ForegroundColor Green
Write-Host "Script de configuration Keycloak" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

# Étape 3a) Récupérer token admin (master realm)
Write-Host "[ÉTAPE 3a] Récupération du token admin (master realm)..." -ForegroundColor Yellow
$tokenResponse = Invoke-WebRequest -Uri "$KEYCLOAK_URL/auth/realms/master/protocol/openid-connect/token" `
  -Method POST `
  -Body "grant_type=password&client_id=admin-cli&username=$ADMIN_USER&password=$ADMIN_PASS" `
  -ContentType "application/x-www-form-urlencoded" -UseBasicParsing

if ($tokenResponse.StatusCode -ne 200) {
  Write-Host "❌ ERREUR: Impossible de récupérer le token admin" -ForegroundColor Red
  Write-Host "Vérifiez : mot de passe admin ($ADMIN_PASS), URL Keycloak ($KEYCLOAK_URL)" -ForegroundColor Red
  exit 1
}

$tokenData = $tokenResponse.Content | ConvertFrom-Json
$TOKEN = $tokenData.access_token
Write-Host "✅ Token admin reçu: $($TOKEN.Substring(0, 20))..." -ForegroundColor Green

# Étape 3b) Récupérer l'ID du client 'asm' dans le realm 'PFE'
Write-Host "`n[ÉTAPE 3b] Récupération de l'ID du client '$CLIENT_ID' dans le realm '$REALM'..." -ForegroundColor Yellow
$clientsResponse = Invoke-WebRequest -Uri "$KEYCLOAK_URL/auth/admin/realms/$REALM/clients?clientId=$CLIENT_ID" `
  -Method GET `
  -Headers @{ Authorization = "Bearer $TOKEN" } `
  -UseBasicParsing

if ($clientsResponse.StatusCode -ne 200) {
  Write-Host "❌ ERREUR: Impossible de récupérer les clients" -ForegroundColor Red
  Write-Host "Vérifiez que le realm '$REALM' existe et que le client '$CLIENT_ID' y est présent" -ForegroundColor Red
  exit 1
}

$clientsData = $clientsResponse.Content | ConvertFrom-Json
if ($clientsData.Count -eq 0) {
  Write-Host "❌ ERREUR: Le client '$CLIENT_ID' n'a pas été trouvé dans le realm '$REALM'" -ForegroundColor Red
  exit 1
}

$INTERNAL_CLIENT_ID = $clientsData[0].id
Write-Host "✅ ID du client trouvé: $INTERNAL_CLIENT_ID" -ForegroundColor Green

# Étape 3c) Définir le secret sur la valeur de .env
Write-Host "`n[ÉTAPE 3c] Définition du client secret à '$CLIENT_SECRET'..." -ForegroundColor Yellow
$secretBody = @{
  value = $CLIENT_SECRET
} | ConvertTo-Json

$secretResponse = Invoke-WebRequest -Uri "$KEYCLOAK_URL/auth/admin/realms/$REALM/clients/$INTERNAL_CLIENT_ID/client-secret" `
  -Method POST `
  -Headers @{ 
    Authorization = "Bearer $TOKEN"
    "Content-Type" = "application/json"
  } `
  -Body $secretBody `
  -UseBasicParsing

if ($secretResponse.StatusCode -eq 200 -or $secretResponse.StatusCode -eq 204) {
  Write-Host "✅ Client secret défini avec succès!" -ForegroundColor Green
  Write-Host "`n========================================" -ForegroundColor Green
  Write-Host "Configuration complétée !" -ForegroundColor Green
  Write-Host "========================================" -ForegroundColor Green
  Write-Host "`nProchaine étape : exécuter dans un terminal :" -ForegroundColor Cyan
  Write-Host "  cd c:\xampp\htdocs\PFE" -ForegroundColor Cyan
  Write-Host "  php artisan config:clear" -ForegroundColor Cyan
  Write-Host "  php artisan cache:clear" -ForegroundColor Cyan
} else {
  Write-Host "❌ ERREUR: Impossible de définir le secret du client" -ForegroundColor Red
  Write-Host "Réponse: $($secretResponse.StatusCode) - $($secretResponse.Content)" -ForegroundColor Red
  exit 1
}
