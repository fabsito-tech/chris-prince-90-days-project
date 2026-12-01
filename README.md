# CHRIS PRINCE – 90 DAYS PROJECT

**DISCIPLINE. CONSISTENCY. EVOLUTION.**

PWA instalable y liviana para organizar una rutina progresiva de 90 días. Está hecha con HTML, CSS y JavaScript sin librerías externas. Los registros y notas personales quedan en IndexedDB dentro del navegador; no se envían al backend. Solo al activar Web Push se envían la suscripción de este dispositivo y la configuración de fechas/horarios/recordatorios necesaria para programar sus avisos.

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

La app pide permiso solo cuando la persona activa la suscripción de este dispositivo. Al hacerlo, crea una suscripción Web Push y envía al backend solo esa suscripción y los horarios/recordatorios configurados; los registros de entrenamiento, notas, ánimo y energía permanecen en IndexedDB. El backend Cloudflare usa una clave VAPID privada almacenada como secreto, una configuración aislada por dispositivo y un cron cada minuto que evalúa las horas en `America/Argentina/Buenos_Aires`. Se puede desactivar la suscripción desde el mismo botón.

La entrega de Web Push depende de los servicios del navegador, la conexión, Android/iOS y la configuración del dispositivo; puede retrasarse o no llegar y no está garantizada. El cron es de mejor esfuerzo: Cloudflare KV no ofrece una operación atómica para deduplicación, por lo que se reduce la posibilidad de duplicados pero no se garantiza exactamente una entrega ni reintentos. No se ha validado una entrega real de push a un dispositivo; cada usuario debe instalar la PWA, aceptar el permiso y activar la suscripción en su propio dispositivo. No se agregaron servicios pagos ni se solicita una tarjeta.

## Datos y copia de seguridad

- Los registros personales permanecen en IndexedDB de este navegador y este dispositivo; no hay cuenta ni sincronización de progreso. Si activás Web Push, el backend guarda la suscripción y solo la configuración necesaria para los recordatorios de ese dispositivo.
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
- `sw.js`: caché offline, receptor/clics de notificación push.
- `worker.js`: código fuente público del backend Web Push; la clave privada vive únicamente como secreto de Cloudflare.
- `icon-192.png`, `icon-512.png`: iconos de instalación.
