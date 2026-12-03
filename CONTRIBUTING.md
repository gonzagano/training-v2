# Cómo colaborar con G-Metrics

Gracias por darme una mano. Esta guía te explica cómo está armada la app, cómo correrla y probarla en tu compu sin tocar nada real, y cómo mandarme cambios.

En la raíz del repo está también `CLAUDE.md`: son las reglas con las que viene trabajando Claude Code en la app. Vale la pena leerlo; esta guía resume lo principal.

---

## 1. Qué es

G-Metrics es una PWA para un preparador físico y sus atletas: planificación de rutinas, registro de cargas y RPE, wellness diario, molestias, tests físicos, informes de equipo y notificaciones push.

- **Front:** HTML + CSS + JavaScript puro. Sin framework ni bundler. Toda la lógica está en un solo `app.js` (~1,2 MB, módulo ES, ~1000 funciones).
- **Datos y login:** Firebase Auth (mail y contraseña) y Firestore. El SDK 10.12.0 se importa por URL de gstatic en las primeras líneas de `app.js`.
- **Servidor:** funciones serverless de Vercel en `api/` (hoy solo `send-push.js`, que manda las notificaciones con `web-push`).
- **Publicación:** cada push a `main` en GitHub se publica solo en Vercel.

## 2. Qué hay en cada archivo

| Archivo | Para qué |
|---|---|
| `app.js` | Toda la app: estado, pantallas, guardado, gráficos. |
| `index.html` | Esqueleto de la página y carga de `app.js` / `styles.css` con `?v=` de versión. |
| `styles.css` | Todos los estilos (tema claro y oscuro). |
| `sw.js` | Service worker: caché offline y recepción de notificaciones. |
| `manifest.json`, `icons/`, `logo*.svg` | Instalación como app en el celular. |
| `api/send-push.js` | Función de Vercel que envía los avisos. Verifica la sesión del profe con su token de Firebase. |
| `tools/` | Revisión estática, pruebas automáticas y publicación (ver abajo). No se publica. |
| `index.js` | Resto de una versión vieja (Cloud Function). La app no lo usa. |

## 3. Correrla en tu compu (sin tocar datos reales)

Las pruebas usan **la app real con un Firebase falso**: `tools/harness/firebase_app.js`, `firebase_auth.js` y `firebase_firestore.js` imitan la API de Firebase y guardan todo en el `localStorage` del navegador. No hace falta ninguna cuenta ni clave, y es imposible tocar la base real desde ahí.

Requisitos: Node 18 o más nuevo, y Edge o Chrome instalado.

```bash
cd tools
npm install            # solo la primera vez (instala puppeteer-core)
cd ..
node tools/harness/build.js    # genera la copia de prueba con Firebase falso
node tools/harness/server.js   # sirve en http://localhost:8735/
```

`build.js` copia `app.js` a `tools/harness/_test_app.js` cambiando los 3 imports de Firebase por los falsos (los `_test_*` están en `.gitignore`). **Hay que volver a correrlo después de cada cambio en `app.js` o `index.html`.**

Para entrar con datos de prueba:

1. Abrí `http://localhost:8735/`.
2. En la consola del navegador pegá todo el contenido de `tools/harness/seed_full.js`. Carga 8 atletas, 2 equipos, una rutina y la biblioteca de ejercicios, con fechas relativas a hoy, y te deja logueado como el profe (`admin1`).
3. Recargá la página.

Para ver la app como un atleta, en la consola:

```js
localStorage.setItem('__testUser', JSON.stringify({uid: 'u1', email: 'u1@test.com'})); location.reload();
```

## 4. Pruebas

```bash
node tools/check.js                          # revisión estática (segundos)
node tools/test.js --quick                   # todas las pruebas en un tamaño de pantalla
node tools/test.js --only=regress            # una sola batería: regress | athlete | nav
node tools/test.js --size=390 --only=regress # una batería en un tamaño: 390 | 768 | 1280
node tools/test.js                           # completo: 3 tamaños × 3 baterías (~15-20 min)
```

- **`check.js`** revisa sintaxis y que todo `onclick="fn()"` tenga su `window.fn = fn` (sin eso el botón no hace nada, porque `app.js` es un módulo).
- **`test.js`** abre Edge/Chrome sin ventana, carga la app de prueba, siembra los datos y ejecuta `tools/harness/regress.js` (profe), `athlete.js` (atleta `u1`) y `nav.js` (botón atrás). Prueba en escritorio 1280 oscuro, iPad 768 claro y celular 390 oscuro. Si no encuentra el navegador, definí `BROWSER_PATH`.
- Los scripts de `harness/` se ejecutan con `eval` dentro de la página y llaman a las funciones de la app **por su nombre global**. Si una prueba usa una función nueva, esa función necesita `window.fn = fn` aunque ningún botón la llame.
- Cada caso es `ok(condición, 'mensaje')`. Si una prueba se cuelga, el runner muestra la última que corrió.
- En los datos de prueba usá **fechas relativas a hoy**, nunca fechas fijas.
- **Cada bug que se arregla suma su caso de prueba** a `regress.js` o `athlete.js`: uno que falle antes del arreglo y pase después.

## 5. Cómo está armada por dentro

- **Estado global `S`.** Las pantallas son strings de HTML que arma `renderMain()` y se insertan en `#main`. Los botones usan `onclick="fn()"`, de ahí la regla de `window.fn = fn`.
- **Guardado:** usar siempre `updateDocSafe` (usa `FieldPath` para claves con `.` o `/`). Hay una cola de reintento para que no se pierdan cargas si se corta internet.
- **El profe puede hacer todo lo del atleta.** La app se usa cara a cara en el gimnasio: toda acción del atleta tiene su equivalente desde la ficha del profe. Al cargar "en nombre de" un atleta se escribe en `personal/{uid del atleta}`, nunca en el del profe ni en el de otro atleta, y se relee para confirmar.
- **Navegación:** el botón atrás y el gesto de deslizar usan `history.pushState` / `popstate`. Cada pantalla nueva tiene que volver al paso anterior real (ver `data-back` y `getNavSnapshot` / `applyNavSnapshot`).

### Datos en Firestore (resumen)

- `users/{uid}`: perfil, rol, `assignedRoutine`, `routineAssignmentHistory[]` (fases con `startDate`), `spaceId` (espacio del profe).
- `personal/{uid}`: `history["w{semanaAbsoluta}-{sesión}"]`, `_sessionLogs`, `wellness[fecha]`, `injuries`, `routineOverrides`, `coachNotes`, `oneRM`. Los registros de una fase anterior se archivan con prefijo `p{n}-`.
- `routines/{id}`, `teams/{id}`, `shared/library`, `pendingAthletes/{id}`.

## 6. Reglas de diseño y textos

- La app y todos sus textos están en **español rioplatense**.
- Nada de texto menor a 11 px. Contraste legible en tema claro y oscuro. Sin scroll horizontal de la página en 390 px. Que nunca aparezca `undefined` o `NaN` en pantalla.
- **Cero carteles explicativos** (letra chica que explica para qué sirve algo). Solo mensajes de "no hay datos" y confirmaciones para acciones destructivas.
- Íconos de línea (SVG) en vez de emojis decorativos. Las caritas de wellness y los íconos de deportes se mantienen.
- Identidad propia: acento azul marino. No copiar colores ni funciones de otras apps.

## 7. Cómo mandarme cambios

1. Hacé un **fork** del repo en tu cuenta y trabajá en una rama con nombre claro (`arreglo-grafico-rpe`, `mejora-carga-offline`…).
2. Si querés que git corra la revisión estática antes de cada push: `git config core.hooksPath .githooks`.
3. Antes de mandar: `node tools/check.js` y `node tools/test.js` completo, los dos en verde.
4. Abrí un **pull request** contra `main` con:
   - qué cambia y por qué, en lenguaje simple (lo voy a leer yo, que no soy programador);
   - capturas si cambia algo que se ve;
   - qué pruebas agregaste.
5. **Un tema por pull request.** Cambios chicos se revisan rápido; uno gigante que toca todo es difícil de aprobar.

Yo reviso cada pull request (con ayuda de Claude Code) antes de aceptarlo. Cuando entra en `main`, se publica a todos los atletas en un minuto, por eso no se acepta nada sin revisión ni con pruebas en rojo.

**No hace falta (y por favor no lo hagas):**
- Tocar el `?v=` de `index.html` ni `CACHE_NAME` de `sw.js`: los pone solo `tools/release.js` al publicar.
- Correr `tools/release.js`: es el script con el que publico yo.
- Subir datos reales de atletas, capturas con datos reales ni archivos de copia de seguridad.

## 8. Lo que no está en el repo

- **Reglas de seguridad de Firestore:** se manejan desde la consola de Firebase. Si un cambio tuyo necesita leer o escribir algo nuevo en Firestore, avisame en el pull request para revisar las reglas.
- **Claves y configuración de Vercel** (las de las notificaciones): no las necesitás. `api/send-push.js` no se puede probar en local sin ellas; si lo tocás, contamelo y lo probamos juntos.
- Los datos de conexión a Firebase que se ven en `app.js` son públicos en toda app web de este tipo. Lo que protege los datos son las reglas de Firestore.

## 9. Por dónde hay más para mejorar

Si buscás dónde aportar, estos son los temas pendientes conocidos:

- **Sistema de diseño:** hay muchos tamaños de letra y colores distintos, y muchos estilos escritos directo en el HTML de `app.js`. Unificarlos en variables y clases de `styles.css` haría que la app se vea más prolija.
- **Código duplicado en `app.js`:** hay funciones parecidas que conviene unificar, sin reescribir la app entera.
- Cualquier cosa que veas lenta, rota o confusa en el celular.

¡Gracias!
