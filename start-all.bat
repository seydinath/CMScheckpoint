@echo off
REM Script pour démarrer l'application EduCMS complète
REM Démarre le backend et le frontend en parallèle

echo.
echo ╔════════════════════════════════════════════╗
echo ║   Démarrage de EduCMS (Backend + Frontend)  ║
echo ╚════════════════════════════════════════════╝
echo.

REM Vérifier que Node.js est installé
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js n'est pas installé ou n'est pas dans le PATH
    pause
    exit /b 1
)

echo [OK] Node.js détecté
echo.

REM Démarrer le backend dans une nouvelle fenêtre
echo [STARTUP] Démarrage du serveur backend sur le port 5000...
start "EduCMS Backend" cmd /k npm run dev:simple
timeout /t 2

REM Démarrer le frontend dans une nouvelle fenêtre
echo [STARTUP] Démarrage du frontend React sur le port 3000...
start "EduCMS Frontend" cmd /k "cd frontend && npm start"

echo.
echo [OK] Les deux serveurs sont en cours de démarrage
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
echo Fermez les fenêtres de terminal pour arrêter les serveurs
echo.
pause
