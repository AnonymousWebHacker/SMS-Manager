# SMS Manager para Saldar

Piloto local 0.2.1 basado en [InvoiceShelf Hello World](https://github.com/InvoiceShelf/module-helloworld/tree/ba134e95393b7ac9c8fbed9ad2150061c9d90ea8),
licencia AGPL-3.0-only. PHP 8.4+, Module API 1.6 y SDK 3.7. El ZIP
incluye el código y los recursos de Vue compilados para el host.

## Cambios en 0.2.1

Esta revisión distingue el paquete de las instalaciones 0.2.0 anteriores. La migración de retención usa el constructor de consultas compatible con el SDK y conserva las claves de deduplicación existentes. No se agregan migraciones. Al actualizar, conservar los datos y aplicar únicamente las migraciones pendientes.

## Integración con SaldarAPP

El proveedor escucha `App\Domains\Sales\Events\InvoiceIssued` después del commit.
El contrato del núcleo está en `docs/modules/sms-manager-integration.md`.
Con `App\Platform\Modules\Contracts\InvoiceReminderReader` registrado,
el contenedor resuelve SaldarHost. Sin ese registro, UnavailableHost bloquea
las notificaciones automáticas. No se recuperan emisiones anteriores.

El adaptador consulta scan en lotes de 50 por empresa y fecha exacta de Lima.
Avanza con el último ID y agrupa la lectura de consentimientos por página.
En cada emisión y de nuevo al despachar consulta read, comprueba elegibilidad
y consentimiento y llama a recipient con el número E.164 exacto. El núcleo
verifica cliente y teléfono y aporta la misma URL corta HTTPS que usan
correo, WhatsApp y QR. El módulo no construye enlaces ni inicia pagos.
Convierte el saldo en unidades menores usando la precisión de la moneda.

## Consentimiento del piloto

La lista del servidor limita los envíos automáticos de facturas. Para avisos de factura y
recordatorios se requiere además consentimiento explícito registrado por un
operador desde la consola del servidor. El comando de alta solicita el teléfono
oculto y confirmación. Nunca pasar el número como argumento. Usar solo
clientes ficticios y números autorizados. Sustituir EMPRESA y CLIENTE por
sus ID numéricos de prueba. El alta reemplaza la autorización anterior del
mismo par. Revocar elimina el teléfono cifrado e invalida la autorización.

```sh
php artisan sms-manager:consent grant EMPRESA CLIENTE
php artisan sms-manager:consent revoke EMPRESA CLIENTE
```

## Operación

La instalación y activación corresponden a SaldarAPP. Para una instalación
local nueva, extraer el ZIP directamente en `Modules/SmsManager/` y ejecutar
`php artisan install:module SmsManager 0.2.1` desde la raíz del host.
El comando migra y activa el módulo. El paquete local
no está firmado para el marketplace. Usa las migraciones del módulo y
el scheduler Laravel de Saldar con PostgreSQL. El comando
`sms-manager:dispatch` corre cada minuto sin solapamiento. No requiere
servidor, trabajador de cola ni intermediario adicionales.

En `/admin/modules/sms-manager/dashboard` el propietario configura su empresa
y el superadministrador vincula el Redmi mediante usuario, contraseña,
ID de dispositivo y SIM de SMSGate. El acceso del superadministrador a
esa ruta en el menú global queda por verificar con SaldarAPP.
La contraseña solo se usa para el intercambio inicial. Laravel cifra el
par de tokens con la clave del host. Mantener HTTPS, depuración desactivada
y excluir cuerpos y cabeceras de estas rutas de los registros del host.
[Autenticación de SMSGate](https://docs.sms-gate.app/integration/authentication/).
Los únicos permisos solicitados son messages:send, messages:read y devices:list.
La renovación se serializa por fila 90 segundos antes de expirar al usar
la sesión. Si el refresh deja de funcionar, desvincular y vincular de nuevo.
Desvincular elimina el secreto local. La revocación remota requiere permisos
que no se solicitan. La actividad reciente se estima con una ventana de veinte minutos: SMSGate puede actualizar lastSeen cada quince minutos en reposo. Se distingue actividad antigua, vínculo ausente y estado no verificable.

El superadministrador puede enviar una prueba manual a un número válido E.164 con autorización del destinatario. Para automatización, la lista `SMS_MANAGER_TEST_NUMBERS`, separada por comas, sigue vacía por defecto. Actualizar la caché de
configuración al cambiarla. Usar únicamente datos ficticios. Las plantillas globales distinguen factura creada, antes del vencimiento, vencimiento hoy y factura atrasada. En Ajustes, solo el superadministrador puede editar y guardar el texto de cada plantilla (hasta 600 caracteres, con las variables {cliente}, {empresa}, {monto}, {vencimiento} y {enlace}; el enlace es obligatorio). La prueba con datos ficticios y el envío automático usan la misma plantilla guardada. Las empresas no pueden modificar estos textos. El historial se pagina en 25, 50 o 100 envíos. El SMS contiene datos de la factura que pasan por SMSGate.

Los horarios se interpretan en America/Lima. Si ya pasó la hora de emisión
programada, se toma la del día siguiente. Los desplazamientos negativos
son días anteriores, cero corresponde al vencimiento y los positivos son
posteriores. Cada factura tiene una emisión y como máximo un recordatorio
por fecha. La reserva atómica ocurre antes del envío. Un fallo o una
respuesta incierta no dispara otro envío. Fallido incluye bloqueos preventivos
y errores sin confirmación. No demuestra que el teléfono no haya enviado.
Se consulta únicamente el ID devuelto por el conector durante 24 horas.
Processed sigue pendiente. Solo Delivered acredita entrega. El historial
global, reservado al superadministrador, muestra los ID de empresa y factura,
fecha programada y destinatario exacto en formato E.164. El teléfono se cifra
con la clave Laravel antes del intento de envío; no se guarda al encolar ni
si se bloquea por elegibilidad, formato o autorización. Un error del gateway
conserva el destinatario intentado; un envío duplicado no lo sobrescribe.
Los registros previos a la migración o con cifrado inválido devuelven un
destinatario desconocido (null). Para un rescate puntual después de migrar,
`php artisan sms-manager:backfill-recipients` inspecciona como máximo los 25
últimos mensajes salientes ya rastreados. Consulta exclusivamente el ID remoto
exacto si coincide con el vínculo vigente y solo cifra un destinatario E.164
único verificado (no cifrado/hasheado en SMSGate); no vuelve a enviar SMS, no
consulta bandejas ni imprime destinatarios. Si falta una evidencia, conserva null.
No se ejecuta automáticamente. El cuerpo y enlace no se almacenan; la API de empresa
no expone destinatarios. Desinstalar con reversión elimina los datos del
módulo.

## Verificación local

Desde el módulo, con InvoiceShelf instalado en la carpeta hermana,
PHP con PDO SQLite y Node 24, ejecutar:

```sh
npm install
npm run build
npm test
php tests/run.php
php tests/gateway.php
php tests/consent.php
php tests/reader.php
php tests/backfill.php
php tests/templates.php
../InvoiceShelf/vendor/bin/pint --test app config database routes tests
../InvoiceShelf/vendor/bin/invoiceshelf-module validate-package .
```

Las pruebas usan una aplicación Laravel aislada, SQLite en memoria,
el evento, el lector Eloquent y el generador de enlaces reales, actores y facturas ficticios, HTTP simulado, Vue en DOM
simulado y PostgreSQL embebido (PGlite) para el DDL y las reservas.
No instalan nada en el núcleo. Para verificar una copia extraída del ZIP,
definir SMS_PACKAGE_PATH con la ruta absoluta del paquete al ejecutar las
pruebas PHP. El conector Gateway puede sustituirse mediante el contenedor.

## Paquete reproducible

Desde el repositorio del módulo, ejecutar `scripts/package.sh` para generar
el ZIP desde HEAD con los recursos compilados versionados. Verificar que
`git diff --exit-code -- dist` no detecte diferencias tras compilar.
El script imprime commit y SHA-256. Las pruebas se ejecutan desde el
repositorio del módulo, no desde el ZIP.
