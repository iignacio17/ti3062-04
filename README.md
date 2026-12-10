# Sistema Web de Gestión · TI3062-04

Aplicación web para planificar, documentar y generar el informe técnico del proyecto de inventario de activos TI de la Evaluación 4 de TI3062 en INACAP La Serena.

- **Autor:** Pablo Ignacio Barraza Rojas, número de lista 04.
- **Publicación:** [ti3062-04.pages.dev](https://ti3062-04.pages.dev/).

## Inventario desplegado en AWS

Inicia el laboratorio de AWS Academy y abre la consola EC2 en Norte de Virginia. Cuando `web-04` esté en ejecución, copia su IPv4 pública y abre `http://IP_PUBLICA/` para usar el inventario. La dirección puede cambiar al detener y volver a iniciar la instancia. El servicio web obtiene la IPv4 vigente mediante IMDSv2 al arrancar, usando el [script de arranque](aplicacion-caso/arranque_ec2.py).

La instancia `bd-04` aloja PostgreSQL en la subred privada. Django inserta y consulta los registros a través de la VPC. Para revisar las evidencias y generar el informe técnico, abre la publicación de Cloudflare Pages.

## Uso local

Desde la carpeta del proyecto, ejecuta `python -m http.server 8000 --bind 127.0.0.1` y abre [el sistema local](http://127.0.0.1:8000/). El navegador carga los datos por HTTP.

El panel calcula el avance como el porcentaje de tareas completadas sobre el total. El archivo [proyecto-04.json](data/proyecto-04.json) incluye la planificación, la problemática, los requerimientos, la comparación cloud y los controles NIST previstos. Para los indicadores se usan los estados `pendiente`, `en curso` y `completada` en las tareas, `implementado` en los controles, y `aprobada` y `fallida` en las pruebas.

En **Planificación** puedes crear, editar y eliminar hitos y tareas. Cada hito tiene descripción y fechas. Cada tarea tiene descripción, hito, responsable, rol, fechas, estado y una dependencia opcional. El cronograma se ordena por fecha de inicio, término y nombre. Los recuentos y el avance se actualizan al guardar. Antes de eliminar un registro vinculado, reasigna las tareas del hito o cambia las dependencias correspondientes.

Los cambios se guardan en el navegador para la dirección desde la que abres el sistema. En **Datos del proyecto**, usa **Exportar JSON** para copiar el proyecto completo a otro navegador. **Importar JSON y reemplazar los datos** pide confirmación después de validar el archivo. Para cargar la versión guardada en la carpeta del proyecto, importa `data/proyecto-04.json`.

Los respaldos anteriores se pueden abrir y exportar. Al editar un registro antiguo, completa los campos nuevos. En el JSON, los hitos conservan `fecha` como fecha de término, añaden `inicio` y `descripcion`, y las tareas enlazan un hito por su identificador en `hitoId`. La planificación usa las listas `hitos` y `tareas` del mismo documento que se guarda y exporta.

En **Problemática y requerimientos**, registra el contexto, los actores y su impacto, los procesos afectados, las necesidades, las características, las dependencias y las limitaciones. El formulario requiere de 3 a 5 características, una por línea. Puedes crear, editar y eliminar requerimientos con códigos únicos `RF-XX` y `RNF-XX`. El módulo muestra cuántos llevas de cada tipo y qué categorías de seguridad, disponibilidad o rendimiento quedan por cubrir.

En **Análisis cloud**, registra proveedores, servicios, costos con fuente y supuestos, y la selección justificada. En **Controles NIST**, **Bitácora** y **Validación y cierre**, registra los controles, configuraciones, evidencias, resultados obtenidos, hallazgos y evaluación final.

En Bitácora y en las pruebas técnicas puedes adjuntar una captura PNG o JPEG de hasta 1 MiB por registro, indicar una ruta o URL de evidencia, o guardar ambas. Las capturas adjuntas se incluyen en el respaldo JSON y en el informe. La capacidad total de adjuntos depende del almacenamiento disponible en el navegador. Usa capturas sin llaves privadas, secretos MFA, códigos QR ni códigos de emergencia.

En **Documento técnico**, completa la portada, pulsa **Generar informe PDF** y elige **Guardar como PDF** en el diálogo de impresión. El informe incluye portada y siete secciones y se construye a partir de los datos guardados cada vez que pulsas el botón.

## Aplicación del caso

El [inventario de activos TI](aplicacion-caso/README.md) tiene su propio servidor Django y base de datos. Para publicar el sistema de gestión, usa una salida estática que incluya únicamente `index.html`, `css/`, `js/` y `data/`.
