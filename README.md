# Christopher Granadillo — Portafolio Profesional & CV Interactivo

Portafolio web y currículum interactivo diseñado para reclutadores técnicos, equipos de ingeniería de software y líderes de ciberseguridad, listo para desplegar sin paso de compilación (*zero-build*) en **GitHub Pages**.

## Características Principales

- **HTML5 Semántico & Diseño Responsivo:** Estética sobria en modo oscuro con acentos cyan y esmeralda, alta legibilidad y soporte completo para escritorio y dispositivos móviles.
- **Integración Dinámica con GitHub REST API:** Consulta en vivo `https://api.github.com/users/Cyberclyzzer/repos` para mostrar exclusivamente los repositorios públicos de la cuenta (excluyendo el repositorio `.github.io` y forks por defecto, con opción interactiva para incluir forks).
- **Filtros y Búsqueda en Tiempo Real:** Filtrado dinámico por lenguaje de programación generado desde los repositorios reales, búsqueda por texto/tópicos y ordenamiento por fecha de actualización, estrellas o nombre.
- **Logro Destacado en Ciberseguridad (CTF):** Tarjeta dedicada al **3er Lugar** en el **University CTF Crystalbox (UJAP)** competido en 7mo semestre frente a equipos de 10mo semestre, incluyendo vista previa y visor ampliado (*lightbox*) del certificado oficial.
- **Exportación a PDF (`@media print`):** Botón dedicado de **Exportar CV (PDF)** con hoja de estilos de impresión optimizada en fondo blanco de alto contraste, ocultando controles de navegación e interfaz web.
- **Soporte Bilingüe (ES / EN):** Selector instantáneo entre Español e Inglés para reclutadores locales e internacionales.

## Estructura del Proyecto

```text
.
├── index.html                           # Estructura HTML5 semántica y configuración Tailwind CDN
├── styles.css                           # Estilos personalizados, animaciones y hoja @media print
├── app.js                               # Lógica de API GitHub, filtros, i18n, modal e impresión
├── assets/
│   └── ctf-crystalbox-certificate.png   # Certificado oficial University CTF Crystalbox
├── .gitignore                           # Exclusiones estándar de sistema, editores y entorno
├── .nojekyll                            # Desactiva el procesamiento Jekyll en GitHub Pages
└── README.md                            # Documentación del proyecto
```

## Vista Previa Local

Como `app.js` utiliza rutas relativas y `fetch` hacia la API pública de GitHub, puedes abrirlo con cualquier servidor HTTP estático local:

```bash
# Con Python 3
python -m http.server 8080

# O con Node.js (npx)
npx serve .
```

Luego visita `http://localhost:8080` en tu navegador.

## Despliegue en GitHub Pages

1. Sube los archivos a la rama principal (`main`) del repositorio en GitHub (`Cyberclyzzer/Chris_CV.github.io` o el repositorio configurado para Pages):
   ```bash
   git add .
   git commit -m "feat: add interactive portfolio and CV for GitHub Pages"
   git push -u origin main
   ```
2. En GitHub, ve a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y guarda los cambios.
4. GitHub Pages publicará el sitio automáticamente en pocos minutos.

## Personalización Rápida

- **Parámetros de la API de GitHub:** En `app.js`, ajusta el objeto `CONFIG` (`githubUsername`, `excludeGithubPagesRepo`, `cacheTtlMs`).
- **Incluir forks por defecto:** Cambia `includeForks: false` a `true` en el objeto `state` de `app.js` (y marca el checkbox correspondiente si lo deseas activo inicialmente).
