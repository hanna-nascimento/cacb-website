@echo off
cd /d "%~dp0"
echo.
echo Abra http://localhost:8080/admin.html no navegador.
echo Pressione Ctrl+C nesta janela para encerrar a previa.
node preview-server.js
