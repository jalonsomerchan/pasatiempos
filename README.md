# Pasatiempos by AlonSoftware

Una colección de juegos de lógica y estrategia, adaptable a móviles e instalable como una sola aplicación. Incluye Quoridor, Dots and Boxes, Bridg-It, Gomoku, Isolation, Domineering, Hex, SOS, Nim, Mancala, Abalone, El Molino, Blokus, Tak, Quarto, Guerra de colores, Hundir la flota, Hamdoku y Slitherlink. Los juegos conservan sus reglas, opciones, niveles y progreso local; las salas multijugador utilizan IttySockets. En Dots and Boxes, el anfitrión elige un tablero de 3 × 3 a 6 × 6 casillas.

## Ejecutar en local

Necesitas Python 3. Abre una terminal en la carpeta raíz del proyecto y ejecuta:

```sh
python3 -m http.server 8000
```

Abre [http://localhost:8000](http://localhost:8000) en el navegador. Mantén la terminal abierta mientras juegas y pulsa **Ctrl+C** en ella para detener el servidor. Si el puerto 8000 está ocupado, usa otro, por ejemplo `python3 -m http.server 8001`, y abre [http://localhost:8001](http://localhost:8001).

No es necesario compilar ni instalar dependencias. Usa el servidor HTTP en lugar de abrir `index.html` directamente: algunos juegos cargan sus niveles mediante `fetch` y la instalación requiere un contexto seguro. Tras la primera visita, espera a que el navegador termine de descargar los recursos para poder jugar sin conexión. Las salas en línea necesitan Internet. El progreso se guarda en el navegador y dispositivo actuales.

## GitHub Pages

Sube el contenido a un repositorio en la rama `main` y selecciona **Settings → Pages → Build and deployment → GitHub Actions**. El flujo incluido publica el sitio en cada cambio en `main`. `CNAME` configura `pasatiempos.alon.one`; configura también el DNS del dominio en tu proveedor y comprueba el dominio y HTTPS en los ajustes de Pages. Las rutas relativas permiten también publicar bajo la ruta de un repositorio.

## Estructura

- `assets/games.js`: catálogo de juegos.
- `assets/`: interfaz compartida, marca e iconos.
- `games/<id>/`: juego y recursos propios.
- `sw.js`: recursos disponibles sin conexión; incrementa la versión de `CACHE` y añade los nuevos archivos al incorporar o modificar un juego.
- [CRITERIOS.md](CRITERIOS.md): contrato y lista de comprobación para nuevas incorporaciones.

## Variantes de los juegos nuevos

- Blokus usa un tablero de 14 × 14 para dos jugadores, 21 piezas por jugador y las dos marcas iniciales interiores; al final se contabilizan las casillas colocadas y las bonificaciones por completar las piezas.
- Tak usa un tablero de 5 × 5, la apertura con piedras del rival y puntuación por piedras planas si no se forma camino.
- Quarto detecta automáticamente cuatro piezas con un rasgo común; no es necesario anunciar la victoria.
- Guerra de colores usa el tablero 12 × 12, expansión ortogonal y territorios permanentes.
- Hundir la flota es solo multijugador; cada cliente conserva su disposición local y envía disparos y respuestas. No es una solución antitrampas.

Mancala usa la variante Kalah: seis hoyos por jugador y cuatro semillas por hoyo.

El Molino permite saltar a cualquier punto libre cuando quedan tres fichas, y termina en empate por triple repetición o 100 movimientos sin captura. Abalone usa la colocación inicial clásica y seis expulsiones para ganar.

## Juegos de estrategia adicionales

Reversi, Cuatro en raya, Conecta 6, Damas, Líneas de Acción, Squadro, Santorini, Onitama, YINSH y El zorro y las ocas están disponibles contra el ordenador o mediante sala en línea. Las partidas individuales se guardan en el navegador y dispositivo actuales; las salas requieren conexión.

- Damas sigue la variante inglesa: capturas obligatorias, coronación al final del turno y tablas tras 40 turnos por jugador sin captura ni movimiento de peón.
- Santorini utiliza las reglas básicas sin poderes.
- El zorro y las ocas usa trece ocas, desplazamientos ortogonales, avance o movimiento lateral de las ocas y saltos encadenados obligatorios del zorro. El zorro gana tras nueve capturas; las ocas ganan bloqueándolo.
- Líneas de Acción, Onitama y El zorro y las ocas declaran empate por triple repetición.

## Niveles de Plumber

Los niveles están en `games/plumber/levels.json`, en el orden en que se desbloquean. Cada nivel tiene un `id` único y `rows`, una lista de filas con piezas separadas por espacios. Las letras indican conexiones: `N` (arriba), `E` (derecha), `S` (abajo) y `W` (izquierda), siempre en ese orden. Por ejemplo, `NE` es un codo y `NES` es una bifurcación. La entrada está a la izquierda de la primera casilla.

La lista opcional `exits` indica las filas de salida en el borde derecho, contando desde cero; por ejemplo, `"exits": [0, 3]` exige conectar ambas salidas. Si se omite, hay una salida en la última fila. El jugador debe llevar agua a todas.

Para añadir un nivel, incorpora al final un objeto con filas cuadradas de 2 a 8 piezas, comprueba que sea resoluble y que no empiece resuelto, y actualiza la versión de la caché en `sw.js`. Conserva los identificadores y el orden para mantener el progreso. Cambiar un tablero invalida su partida en curso, pero no los niveles completados.
