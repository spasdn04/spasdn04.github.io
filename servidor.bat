@echo off
rem Arranca el portfolio en local y abre el navegador.
rem (Hace falta porque el navegador bloquea la carga de archivos con doble clic.)
cd /d "%~dp0"
echo.
echo   Portfolio en marcha: http://localhost:8137
echo   Deja esta ventana abierta. Cierra con Ctrl+C o cerrando la ventana.
echo.
start "" "http://localhost:8137"
python -m http.server 8137
if errorlevel 1 py -m http.server 8137
pause
