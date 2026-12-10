# Recuperación de PostgreSQL y despliegue del inventario

Registro de resultados observados el 9 de diciembre de 2026 en AWS Academy.

## Diagnóstico en bd-04

- `ip -brief -4 address` confirmó `10.4.2.64/24` en ens5.
- `pg_lsclusters` mostró el clúster PostgreSQL 18 main en estado down.
- `journalctl -u postgresql@18-main.service` y el log del clúster indicaron: syntax error in file "/etc/postgresql/18/main/postgresql.conf" line 60, near token ".2".
- La línea 60 tenía `listen_addresses = 10.4.2.64` sin comillas. Los archivos pertenecían a postgres:postgres y eran legibles por postgres: postgresql.conf 644, pg_hba.conf 640.

## Corrección en bd-04

- Copia de respaldo: /etc/postgresql/18/main/postgresql.conf.pre-reparacion-20261209T222304Z.
- El diff confirmó el cambio a `listen_addresses = '10.4.2.64'`. El comando `postgres -C listen_addresses` con el archivo de configuración devolvió 10.4.2.64.
- `systemctl is-active postgresql@18-main` devolvió active. `pg_lsclusters` mostró online y `ss -ltn` mostró LISTEN en 10.4.2.64:5432. La consulta de reglas HBA inválidas devolvió 0.
- Desde web-04, `pg_isready -h 10.4.2.64 -p 5432 -d ti3062_04 -t 4` devolvió accepting connections.

## Despliegue y validación

- `manage.py migrate --noinput` aplicó inventario.0001_initial (OK). El rol de mantenimiento quedó con NOLOGIN y sin contraseña. Las reglas HBA de red se limitaron a inv_app_04 desde 10.4.1.53/32.
- `nginx -t` aprobó la configuración. Gunicorn (ti3062-04) y Nginx quedaron activos; el GET local devolvió HTTP 200.
- Desde un cliente externo se creó una categoría y un activo por HTTP. Una solicitud GET posterior mostró el activo.
- Desde web-04, una consulta SQL autenticada como inv_app_04 recuperó el mismo activo y confirmó permiso de inserción y ausencia de permisos de borrado y creación de objetos.

Resultados detallados en p1-resultado.json y p3-postgresql.txt. Se conservan los datos de prueba para poder repetir la demostración.
