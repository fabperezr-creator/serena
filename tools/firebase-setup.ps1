# Crea el proyecto Firebase de Serena, la base de datos Firestore, la app web y publica las reglas.
# Uso: & .\tools\firebase-setup.ps1
$ErrorActionPreference = 'Continue'
$fb = @('C:\Program Files\nodejs\node.exe', (Join-Path $PSScriptRoot 'node_modules\firebase-tools\lib\bin\firebase.js'))
function Invoke-Fb { & $fb[0] $fb[1] @args }
$proj = 'serena-berner-e6435c'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

Write-Host "`n== 1/4 Proyecto $proj ==" -ForegroundColor Yellow
$exists = Invoke-Fb projects:list --json | Out-String
if ($exists -notmatch $proj) { Invoke-Fb projects:create $proj --display-name 'Serena' }
else { Write-Host 'El proyecto ya existe.' }

Write-Host "`n== 2/4 Base de datos Firestore ==" -ForegroundColor Yellow
Invoke-Fb firestore:databases:create '(default)' --location nam5 --project $proj

Write-Host "`n== 3/4 App web y configuracion ==" -ForegroundColor Yellow
$apps = Invoke-Fb apps:list WEB --project $proj --json | Out-String | ConvertFrom-Json
$appId = ($apps.result | Select-Object -First 1).appId
if (-not $appId) { Invoke-Fb apps:create WEB 'Serena web' --project $proj | Out-Null; $apps = Invoke-Fb apps:list WEB --project $proj --json | Out-String | ConvertFrom-Json; $appId = ($apps.result | Select-Object -First 1).appId }
$cfg = Invoke-Fb apps:sdkconfig WEB $appId --project $proj --json | Out-String | ConvertFrom-Json
$c = $cfg.result.sdkConfig
$js = "// Configuracion publica del proyecto Firebase (no es secreta: la seguridad esta en firestore.rules).`nwindow.SERENA_FIREBASE={apiKey:'$($c.apiKey)',authDomain:'$($c.authDomain)',projectId:'$($c.projectId)',storageBucket:'$($c.storageBucket)',messagingSenderId:'$($c.messagingSenderId)',appId:'$($c.appId)'};`n"
[IO.File]::WriteAllText((Join-Path $root 'firebase-config.js'), $js, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "firebase-config.js escrito para $($c.projectId)"

Write-Host "`n== 4/4 Reglas de seguridad ==" -ForegroundColor Yellow
Invoke-Fb deploy --only firestore:rules --project $proj

Write-Host "`nLISTO-SERENA-FIREBASE" -ForegroundColor Green
