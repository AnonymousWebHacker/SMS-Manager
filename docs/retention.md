# Retención del historial SMS

Solo un superadministrador puede consultar o modificar la política global
(`GET/PUT /api/v1/sms-manager/retention`). La configuración predeterminada
conserva los últimos 500 registros, sin máximo de antigüedad. El límite de
registros admite 100, 500, 1000 y 5000; el límite opcional de días admite
7, 30, 90 y 180 (null/0 desactiva el límite de días). Guardar la política
no borra ningún registro en ese momento.

El comando existente `sms-manager:dispatch` aplica la política como máximo
una vez al día en America/Lima, después de procesar los envíos y sus estados.
Conserva siempre los pendientes, los mensajes de las últimas 24 horas y los
envíos cuya ventana de confirmación esté activa. Los registrados como enviados
pueden eliminarse después de la ventana de confirmación de 24 horas. Por ello el
historial puede superar temporalmente el límite elegido. Se eliminan las filas
elegibles antiguas que excedan el límite de cantidad o antigüedad.

Una tabla pequeña de claves de deduplicación de facturas conserva únicamente la
clave de notificación (sin número, contenido ni estado) aunque el registro de
historial se limpie. La migración incorpora claves de facturas existentes y la
reserva de futuras facturas es transaccional junto con el encolado del SMS.
La limpieza también incorpora cualquier clave faltante antes de eliminar su fila
de historial. Así, la repetición de un evento de factura nunca vuelve a enviar el SMS
solo por haber eliminado el historial. Los recordatorios se generan únicamente
para su fecha actual de Lima; se protegen sus registros del día.

Migrar antes de desplegar el código:
```sh
php artisan migrate --path=Modules/SmsManager/database/migrations/2026_12_22_000004_create_sms_manager_retention.php --force
```

No reviertas esta migración después de ejecutar limpieza sin conservar/restaurar
la tabla de claves de deduplicación: su pérdida permitiría la repetición de
eventos históricos. Desinstalar el módulo elimina todos sus datos mediante
las migraciones reversibles.
