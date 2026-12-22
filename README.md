# SMS Manager para Saldar

Piloto local 0.1.0 basado en [InvoiceShelf Hello World](https://github.com/InvoiceShelf/module-helloworld/tree/ba134e95393b7ac9c8fbed9ad2150061c9d90ea8),
licencia AGPL-3.0-only. PHP 8.4+, Module API 1.6 y SDK 3.7. El ZIP
incluye el código y los recursos de Vue compilados para el host.

## Integración pendiente con SaldarAPP

El proveedor escucha el evento confirmado en el núcleo
`App\Domains\Sales\Events\InvoiceIssued` después del commit.
El contrato del núcleo está en `docs/modules/sms-manager-integration.md`.
Hasta que se conecte un lector, `UnavailableHost` devuelve listas vacías
y ninguna factura elegible. No se recuperan automáticamente emisiones
anteriores a la activación.

SaldarAPP debe coordinar el enlace del contenedor para
`Modules\SmsManager\Host` con el adaptador del módulo cuando se publiquen
las interfaces siguientes.

* `due(companyId, date)` recorre por cursor lotes acotados de IDs de la empresa
  con vencimiento en esa fecha local (AAAA-MM-DD).
* `pending(companyId, invoiceId)` devuelve un DTO Invoice actualizado o null.
  Verifica pertenencia, emisión efectiva, saldo pendiente y consentimiento
  SMS para esa empresa, cliente y número. Excluye borradores, abonos,
  anulaciones, eliminaciones y recordatorios suspendidos. Debe aportar nombre,
  empresa, monto formateado con moneda, vencimiento local, teléfono E.164 y
  el mismo enlace corto HTTPS que usan correo, WhatsApp y QR. El módulo
  nunca crea enlaces, pagos ni códigos QR.

## Operación

La instalación y activación corresponden a SaldarAPP. El paquete local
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
que no se solicitan. El estado conectado es una estimación por actividad
del dispositivo activo en los cinco minutos anteriores.

El servidor admite exclusivamente números de prueba autorizados, en
`SMS_MANAGER_TEST_NUMBERS`, separados por comas, vacía por defecto.
Aplica tanto a pruebas como a automatización. Actualizar la caché de
configuración al cambiarla. Usar únicamente datos ficticios. La plantilla
es fija. El SMS contiene datos de la factura que pasan por SMSGate.

Los horarios se interpretan en America/Lima. Si ya pasó la hora de emisión
programada, se toma la del día siguiente. Los desplazamientos negativos
son días anteriores, cero corresponde al vencimiento y los positivos son
posteriores. Cada factura tiene una emisión y como máximo un recordatorio
por fecha. La reserva atómica ocurre antes del envío. Un fallo o una
respuesta incierta no dispara otro envío. Fallido incluye bloqueos preventivos
y errores sin confirmación. No demuestra que el teléfono no haya enviado.
Se consulta únicamente el ID devuelto por el conector durante 24 horas.
Processed sigue pendiente. Solo Delivered acredita entrega. El historial
muestra los ID de empresa y factura y la fecha programada, sin destinatario,
cuerpo ni enlace. Desinstalar con reversión elimina los datos del módulo.

## Verificación local

Desde el módulo, con InvoiceShelf instalado en la carpeta hermana,
PHP con PDO SQLite y Node 24, ejecutar:

```sh
npm install
npm run build
npm test
php tests/run.php
php tests/gateway.php
../InvoiceShelf/vendor/bin/pint --test app config database routes tests
../InvoiceShelf/vendor/bin/invoiceshelf-module validate-package .
```

Las pruebas usan una aplicación Laravel aislada, SQLite en memoria,
el evento real, actores y facturas ficticios, HTTP simulado, Vue en DOM
simulado y PostgreSQL embebido (PGlite) para el DDL y las reservas.
No instalan nada en el núcleo. Para verificar una copia extraída del ZIP,
definir SMS_PACKAGE_PATH con la ruta absoluta del paquete al ejecutar las
pruebas PHP. El conector Gateway puede sustituirse mediante el contenedor.
