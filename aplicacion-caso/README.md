# Inventario de activos TI

Aplicación del caso TI3062-04. Registra categorías y activos y consulta el inventario con la categoría relacionada. El código de inventario y el nombre de cada categoría se validan como únicos. Los datos se guardan en la base de datos.

## Prueba local en PowerShell

Abre esta carpeta y activa un entorno virtual de Python. Instala los paquetes de `requirements.txt`. Para probar con SQLite:

```powershell
$env:CASO_SECRET_KEY = python -c "from secrets import token_urlsafe; print(token_urlsafe(48))"
$env:CASO_SQLITE = '1'
python manage.py migrate
python manage.py runserver 127.0.0.1:8001
```

Abre [el inventario local](http://127.0.0.1:8001/), registra una categoría y luego un activo.

## Configuración PostgreSQL

Sin `CASO_SQLITE`, la aplicación usa PostgreSQL en la base `ti3062_04`. Configura `CASO_SECRET_KEY`, `CASO_DB_HOST`, `CASO_DB_USER` y `CASO_DB_PASSWORD` en el entorno del proceso. `CASO_DB_PORT` es opcional y usa 5432 por defecto. `CASO_HOSTS` admite nombres de host separados por coma. Activa `CASO_HTTPS=1` cuando sirvas el sitio por HTTPS.

Aplica las migraciones con una cuenta de mantenimiento. La cuenta de ejecución necesita conexión a `ti3062_04`, uso del esquema y permisos SELECT e INSERT sobre las dos tablas y USAGE sobre las secuencias de sus identificadores. Configura la autenticación del motor para aceptar la cuenta de ejecución desde el servidor web. Guarda los secretos fuera del repositorio.

Para el despliegue, sirve `inventario.wsgi:application` con un servidor WSGI. `runserver` se usa para pruebas locales.
