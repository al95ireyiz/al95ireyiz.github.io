@echo off
rem Preview the site with clean addresses (http://localhost:8000/home/), like on GitHub Pages.
rem Needs Python. Close this window to stop the preview.
cd /d "%~dp0"
start "" http://localhost:8000/home/
python -m http.server 8000 --bind 127.0.0.1
