@echo off
rem Lance l'admin des projets du portfolio sur ce PC et l'ouvre dans le navigateur.
rem Les -d montent les limites d'envoi de PHP (par defaut : 2 Mo par image, 8 Mo en tout).
cd /d "%~dp0"
set "PHP=php"
where php >nul 2>nul || for /d %%d in ("C:\wamp64\bin\php\php*") do set "PHP=%%d\php.exe"
start "" "http://localhost:8000/admin.php"
echo Admin du portfolio : http://localhost:8000/admin.php  (fermer cette fenetre pour l'arreter)
"%PHP%" -d upload_max_filesize=64M -d post_max_size=256M -d max_file_uploads=50 -S localhost:8000
