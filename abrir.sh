#!/bin/sh
# Abre Oído en el navegador con un servidor local (necesario para los sonidos reales).
cd "$(dirname "$0")"
PORT=8767
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
sleep 1
xdg-open "http://127.0.0.1:$PORT/" >/dev/null 2>&1
echo "Oído abierto en http://127.0.0.1:$PORT/  (cerrá esta terminal o Ctrl+C para apagarlo)"
wait
