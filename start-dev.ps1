$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $root "backend"
$frontendPath = Join-Path $root "frontend"

$backendCommand = "Set-Location '$backendPath'; php artisan serve --host=127.0.0.1 --port=8000"
$frontendCommand = "Set-Location '$frontendPath'; npm run dev -- --host 127.0.0.1 --port 5173 --strictPort"

Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $backendCommand
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $frontendCommand

Write-Host "Backend: http://127.0.0.1:8000"
Write-Host "Frontend: http://127.0.0.1:5173"
