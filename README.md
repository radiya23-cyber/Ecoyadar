# EcoRadar V1 — guía de instalación

EcoRadar V1 es una aplicación web progresiva (PWA) en español e inglés, basada en el HTML inicial del proyecto. Incluye inicio de sesión por correo, búsqueda real de registros de especies mediante la API pública de iNaturalist, observaciones de texto guardadas por usuario en Firestore, misiones educativas y modo instalable.

## Importante antes de probar

- La aplicación **no usa IA para identificar fotografías**. La búsqueda consulta datos reales de iNaturalist.
- No se suben fotografías de reportes en esta versión. El formulario avisa al usuario de esa limitación.
- Las observaciones se guardan como **no verificadas** y solo las puede leer la cuenta que las creó.
- Los puntos y misiones de V1 son educativos, no una certificación de impacto. Como el cliente web no es un entorno confiable, no uses esta versión para premios, concursos con valor económico ni clasificaciones públicas.
- Firebase tiene cuotas gratuitas, pero requiere configurar el proyecto y revisar sus límites actuales. No compartas contraseñas ni archivos de credenciales privados.
- La app necesita internet para iniciar sesión, consultar especies y sincronizar observaciones. El shell puede quedar en caché; no es una aplicación completamente offline.

## 1. Crear el proyecto Firebase gratuito

1. Abre https://console.firebase.google.com/ e inicia sesión con una cuenta de Google.
2. Pulsa **Add project / Crear proyecto**. Ponle un nombre, por ejemplo `ecoradar-escolar`.
3. Google Analytics es opcional para esta V1; puedes desactivarlo.
4. Dentro del proyecto, entra en **Build → Authentication → Get started**.
5. En **Sign-in method**, activa **Email/Password** y guarda.
6. En **Build → Firestore Database**, crea una base de datos. Para publicar, selecciona modo de producción y una ubicación apropiada. La ubicación no se cambia fácilmente después.
7. En Project settings (engranaje) → General → Your apps, registra una aplicación web (`</>`). Copia los campos de configuración que Firebase muestra.
8. Abre `app.js` y reemplaza el objeto `firebaseConfig` con tus valores reales. Mantén las comillas y las comas. La configuración web no es una contraseña; la seguridad depende de las reglas de Firestore y de los proveedores habilitados.
9. En Firestore → Rules, pega el contenido de `firestore.rules` y pulsa **Publish**.

## 2. Probar localmente

No abras `index.html` con doble clic: los módulos JavaScript y el service worker requieren un servidor HTTP/HTTPS.

Opción con VS Code:
1. Abre la carpeta `EcoRadar_V1`.
2. Instala la extensión **Live Server** si no la tienes.
3. Pulsa con el botón derecho sobre `index.html` → **Open with Live Server**.
4. Registra una cuenta de prueba. Si falla, abre la consola del navegador (F12) y revisa el error de Firebase.

También puedes usar Python si está instalado:
```bash
python -m http.server 8000
```
Luego abre `http://localhost:8000`. La autenticación de Firebase requiere que el dominio de desarrollo esté permitido si la consola lo solicita. En Firebase Authentication → Settings → Authorized domains, verifica `localhost`.

## 3. Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub, por ejemplo `ecoradar`.
2. Sube el contenido de esta carpeta manteniendo la estructura: `index.html`, `app.js`, `style.css`, `manifest.json`, `sw.js`, `firestore.rules` y `icons/`.
3. En GitHub, entra en **Settings → Pages**. Elige publicar desde la rama principal y la carpeta raíz (`/(root)`).
4. Espera a que GitHub muestre la URL HTTPS de tu sitio.
5. En Firebase Authentication → Settings → Authorized domains, añade el dominio de GitHub Pages que corresponda. No añadas una ruta, solo el dominio.
6. Abre la URL HTTPS en el teléfono y prueba crear cuenta, iniciar sesión, buscar una especie y guardar una observación.

## 4. Instalar en los dispositivos

- **Android (Chrome):** abre la URL, menú ⋮ → Install app / Add to Home screen.
- **Windows (Edge o Chrome):** abre la URL y usa el icono de instalación de la barra de direcciones o el menú.
- **iPhone/iPad:** abre la URL en Safari → Compartir → Añadir a pantalla de inicio. El botón de instalación automática no está disponible de igual forma en todos los navegadores de iOS.

## 5. Fotografías y atribución

La búsqueda usa la API pública de iNaturalist. Las fichas enlazan al registro original y muestran la atribución que entrega la fuente cuando está disponible. Las fotografías se sirven desde la URL que entrega iNaturalist; las condiciones de reutilización dependen de la licencia de cada foto. Revisa la página de la observación antes de reutilizar imágenes fuera de la app.

La foto de portada es una fotografía alojada por Unsplash a través de una URL remota. Para uso escolar puedes sustituirla por una fotografía propia con permiso o por una imagen cuya licencia hayas verificado. No descargues ni vuelvas a publicar imágenes sin revisar sus términos.

## 6. Limitaciones conocidas de V1

- Sin carga real de fotos de observaciones: no se configura almacenamiento de imágenes para mantener la primera versión sencilla y de bajo costo.
- Sin mapa ni ubicación GPS; el lugar es texto opcional y aproximado.
- Sin identificación automática por cámara ni afirmaciones de IA.
- Sin moderación administrativa ni feed público de reportes.
- Los perfiles son privados por reglas de Firestore; no existe una clasificación compartida.
- Las reglas del perfil protegen los datos de otros usuarios, pero no evitan que alguien manipule sus propios puntos desde el navegador. Antes de usar puntos en competencias públicas, hay que trasladar el cálculo a un backend confiable.
- Si Firestore exige crear un índice compuesto para la consulta de observaciones, sigue el enlace de error que ofrece Firebase para crearlo.

## Fuentes técnicas

- Firebase Web: https://firebase.google.com/docs/web/setup
- Firebase Authentication: https://firebase.google.com/docs/auth/web/password-auth
- Firestore Security Rules: https://firebase.google.com/docs/firestore/security/get-started
- iNaturalist API: https://api.inaturalist.org/v1/docs/
- PWA: https://developer.mozilla.org/docs/Web/Progressive_web_apps

Objetivo educativo
EcoRadar es una aplicación educativa diseñada para fomentar el conocimiento y la protección de la biodiversidad.

Mediante la ciencia ciudadana, los estudiantes pueden explorar información sobre diferentes especies, registrar observaciones y desarrollar conciencia ambiental.

El proyecto busca integrar la tecnología, la programación y la educación ambiental.

Tecnologías utilizadas
HTML
CSS
JavaScript
Firebase Authentication
Cloud Firestore
API pública de iNaturalist
Progressive Web App (PWA)
Desarrolladores
Proyecto educativo desarrollado por estudiantes como parte de una iniciativa de programación y tecnología educativa por estos estudiantes: 
Christian Yandel Marcial Santiago	
Camila A Quinones Torres		
Katherine Mercado Muñiz		
Anthony Torres Morales		
Jadiel Rodríguez			
Alan Jael Vega Lucena		
Christian Emanuel González		
José Velázquez Matos		
Dylan Vélez Pacheco			
Deriel Torres Vega	


Demostración de EcoRadar
Enlace de la aplicación: [PENDIENTE DE AÑADIR]

Código fuente
El código fuente está disponible en GitHub:

https://github.com/radiya23-cyber/Ecoyadar
