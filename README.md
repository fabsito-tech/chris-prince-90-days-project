# CHRIS PRINCE – 90 DAYS PROJECT

**DISCIPLINE. CONSISTENCY. EVOLUTION.**

PWA instalable y liviana para organizar una rutina progresiva de 90 días. Está hecha con HTML, CSS y JavaScript sin librerías externas. Los datos personales quedan en IndexedDB dentro del navegador; no se envían a servidores.

## Funciones

- Panel de día del proyecto, progreso, racha, próxima sesión y resumen semanal.
- Plan inicial de fuerza general lunes/miércoles/viernes, movilidad martes/jueves, actividad recreativa sábado y descanso domingo. Se pueden editar los siete días y horarios.
- Sesiones para principiantes, con calentamiento, indicaciones, opciones suaves y pausas. La carga progresa gradualmente; no hace falta entrenar al agotamiento.
- Calendario de 90 días, registros de actividad/recuperación, notas, energía y ánimo, historial y gráfico semanal.
- Ajustes de nombre y horarios, recordatorios opcionales, exportación/importación JSON y reinicio con doble confirmación.
- Service Worker con caché de primera carga para abrir la app sin conexión.

## Publicar con GitHub Pages

1. En el repositorio, abrí **Settings → Pages**.
2. En **Build and deployment**, elegí **Deploy from a branch**.
3. Seleccioná la rama **main** y la carpeta **/(root)**; guardá.
4. Cuando GitHub termine el despliegue, la URL será `https://fabsito-tech.github.io/chris-prince-90-days-project/`.
5. Abrí esa URL una vez con conexión para descargar los recursos y habilitar el modo offline. HTTPS es necesario para instalar y usar notificaciones.

## Instalar en Android

1. Abrí la URL publicada en **Chrome**.
2. Menú ⋮ → **Instalar aplicación** o **Agregar a pantalla principal**. También puede aparecer el botón de instalación dentro de la app.
3. Confirmá. Luego se abre desde su ícono en modo independiente.

## Notificaciones y límites

La app pide permiso solo cuando la persona activa una notificación. Puede mostrar avisos con la Notifications API mientras una sesión de la app/navegador está activa. El Service Worker presenta la notificación; **no programa alarmas autónomas**. Si Android cierra Chrome o la app, el teléfono se reinicia, o el navegador suspende la página, un recordatorio puede no dispararse. No se promete funcionamiento en segundo plano.

Para notificaciones con la app cerrada hay que configurar un servidor/servicio Web Push externo: crear claves VAPID, solicitar permiso, suscribir cada dispositivo con `PushManager.subscribe`, registrar de forma segura cada suscripción en el backend y programar allí los envíos según las preferencias. El service worker tiene un receptor básico del evento `push` con campos JSON `title` y `body`; por sí solo no suscribe ni envía nada. Mantener la clave privada solo en el servidor. Este repositorio no incluye pantalla de suscripción, backend, claves, envío push ni servicios pagos. La entrega depende del navegador y del sistema operativo.

## Datos y copia de seguridad

- Los datos permanecen en IndexedDB de este navegador y este dispositivo; no hay cuenta ni sincronización.
- En **Ajustes → Copia de seguridad**, exportá el JSON y guardalo fuera del teléfono (por ejemplo, en un equipo o almacenamiento privado).
- Para restaurar, abrí la app en el dispositivo destino, importá el JSON y confirmá el reemplazo. No compartas el archivo: puede contener notas personales.
- Borrar almacenamiento/datos del navegador puede borrar el progreso. Exportá una copia antes de desinstalar o limpiar Chrome.

## Seguridad y uso responsable

La planificación es una guía general y no reemplaza orientación profesional. Si sos adolescente, entrená con supervisión adulta cuando sea posible; priorizá técnica cómoda, descanso y actividad apropiada a tu edad. Frená ante dolor, mareos o malestar y contáselo a una persona adulta de confianza. No se plantean metas de peso, dietas ni sesiones obligatorias al agotamiento.

## Archivos

- `index.html`: pantallas y navegación.
- `styles.css`: interfaz adaptable oscura/dorada.
- `app.js`: lógica, calendario, recordatorios y exportación/importación.
- `manifest.webmanifest`: identidad, iconos y modo instalable.
- `sw.js`: caché offline y clics de notificación.
- `icon-192.png`, `icon-512.png`: iconos de instalación.
