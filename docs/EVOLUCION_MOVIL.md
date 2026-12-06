# Evolución móvil y consulta de recuerdos

## Estado y alcance

Este documento define el objetivo y las decisiones acordadas para una nueva experiencia móvil de GeoLúpulus. Es el contrato funcional de referencia para el desarrollo en curso.

### Objetivos

- Mantener intacta la vista web actual en escritorio.
- En un móvil, mostrar automáticamente una experiencia adaptada a móvil con las mismas estadísticas y datos de asistencia que la web actual.
- Añadir una pantalla móvil pública de consulta de shareables, accesible desde la navegación móvil, para buscar un equipo y consultar sus asistencias y las fechas de entrega.
- Mantener todo el mantenimiento de datos en Google Sheets. La web nueva será de solo lectura.

### Fuera de alcance

- No rediseñar ni cambiar el comportamiento de escritorio.
- No registrar ni editar entregas desde la web.
- No añadir autenticación a la consulta pública de shareables.
- No cambiar la fuente de asistencia ni deducir asistencias a partir de estadísticas agregadas.

## Situación actual comprobada en el código

- La aplicación es React 18 con Vite y Tailwind; el punto de entrada renderiza `src/App.jsx`.
- `src/App.jsx` contiene la vista actual: filtros por año, organizador y equipo asistente, tarjetas de resumen, mapa de actividad, ranking, datos por organizador y listado de eventos.
- `src/hooks/useEventData.js` lee dos CSV publicados de Google Sheets, definidos en `src/utils/constants.js`.
- El CSV de asistencias se transforma en pares lógicos `eventId` y `attendee`. El nombre del equipo se utiliza para filtrar los eventos en los que aparece.
- `src/utils/parseCSV.js` interpreta la primera fila como cabeceras; los nombres de columna aceptados se resuelven en `useEventData.js`.
- La aplicación no tiene ahora un canal de escritura a Google Sheets. La solución acordada sigue siendo solo lectura.

Antes de programar, el agente debe comprobar las cabeceras y los datos reales de las hojas disponibles para el proyecto. El código confirma los campos que intenta leer, pero no demuestra que todos los datos históricos estén completos, que las filas estén libres de duplicados ni que las hojas de lectura estén publicadas correctamente.

## Experiencia y navegación

### Vista de escritorio

La vista de escritorio existente debe permanecer sin cambios funcionales ni visuales intencionados. La nueva lógica debe integrarse sin alterar el renderizado de escritorio, sus filtros o sus gráficos.

### Vista móvil pública

La selección se hará automáticamente por el viewport/CSS, no por el agente de usuario ni por una preferencia persistida. En móvil se conservará la finalidad de la página: consultar las mismas estadísticas y eventos.

Propuesta de organización móvil, pendiente de validación visual durante la implementación:

1. **Resumen**: cifras principales y acceso visible a las secciones.
2. **Eventos**: filtros compactos, búsqueda/navegación por resultados y tarjetas de evento legibles y fáciles de tocar.
3. **Estadísticas**: mapa de actividad, ranking y desglose de organizadores, adaptados a ancho móvil y sin exigir desplazamiento horizontal para leer la información esencial.

Usar navegación móvil persistente (por ejemplo, barra inferior) solo si la implementación conserva espacio útil, accesibilidad y una jerarquía clara. Evitar comprimir los gráficos actuales hasta volverlos ilegibles; se puede reorganizar o plegar contenido siempre que siga disponible.

Filtros, estados de carga, error y reintento deben seguir siendo utilizables con tacto. Las listas extensas deben ofrecer resultados progresivos o una navegación equivalente, sin bloquear la página completa.

### Pantalla de shareables

Se abrirá desde el acceso «Shareables» de la experiencia móvil, sin requerir un parámetro especial ni autenticación. La página puede informar a los equipos que reclamen el shareable cuando hayan alcanzado un hito.

Flujo:

1. Mostrar un campo de búsqueda de equipo al entrar.
2. Permitir buscar por nombre de equipo, sin distinguir mayúsculas/minúsculas y tolerando espacios exteriores.
3. Mostrar coincidencias mientras se escribe; nombres exactos y únicos son la identidad de negocio asumida.
4. Al elegir un equipo, mostrar su nombre, el número de asistencias históricas calculado desde el CSV de asistencias y los estados de cada hito: «No disponible» antes de alcanzar el número requerido, «Disponible» al alcanzarlo y «Entregado» cuando conste una fecha.
5. Si no hay coincidencias, mostrar un estado vacío claro. Si falta el equipo en la tabla de recuerdos, mostrar que no hay entregas registradas, sin confundirlo con un fallo de carga.
6. Mostrar estados de carga y error por separado para los CSV de estadísticas/asistencias y la tabla de recuerdos; ofrecer reintento.
7. Ofrecer un control claro para borrar la búsqueda/volver a buscar otro equipo.

La pantalla es pública y de consulta. Debe indicar que los equipos pueden reclamar el shareable cuando esté disponible. No debe mostrar controles que parezcan guardar, marcar como entregado o editar datos.

### Acceso y privacidad

La consulta de shareables es pública y se abre desde la propia navegación móvil. La tabla solo debe contener información que el propietario acepte publicar a los visitantes de la aplicación.

## Modelo de datos en Google Sheets

Se recomienda mantener la hoja actual de asistencias y añadir una hoja separada de recuerdos. Evitar una sola columna numérica de “nivel entregado”: puede ocultar un hito pendiente o una entrega omitida. Una fecha por hito mantiene la trazabilidad y representa de forma inequívoca que la entrega está registrada.

### Asistencias (fuente existente)

Una fila representa la asistencia de un equipo a un evento:

| Campo lógico | Cabeceras que el código actual acepta |
| --- | --- |
| Identificador de evento | `event`, `eventid`, `codi` |
| Nombre único del equipo | `equip`, `attendee`, `user` |

Para el conteo, contar pares únicos `(identificador de evento, nombre de equipo)`. Ignorar filas incompletas y duplicados del mismo par. La regla coincide con “una asistencia de un equipo a un evento”; validar esta suposición contra los datos reales antes de implementar. Los nombres de equipo se comparan sin diferencias de mayúsculas/minúsculas y con espacios exteriores recortados, conservando el nombre original para mostrarlo.

### Recuerdos (`Shareables`, hoja de solo lectura para la web)

Una fila por equipo, con nombre único y una columna de fecha por recuerdo:

| Campo lógico | Ejemplo de cabecera propuesta |
| --- | --- |
| Nombre único del equipo | `equip` |
| Fecha de entrega del recuerdo de primera asistencia | `data_1` |
| Fecha de entrega del recuerdo de 10 asistencias | `data_10` |
| Fecha de entrega del recuerdo de 25 asistencias | `data_25` |
| Fecha de entrega del recuerdo de 50 asistencias | `data_50` |

La pestaña de Google Sheets se llama `Shareables`. Las cabeceras son una propuesta de contrato, no una afirmación sobre la hoja existente. Una celda vacía significa “sin fecha registrada”. La hoja puede contener solo equipos con alguna fecha; la pantalla debe tratar un equipo ausente como sin entregas registradas. La tabla se mantiene manualmente en Sheets y se expone a la aplicación mediante lectura CSV, igual que las fuentes actuales. Acordar la publicación/visibilidad de esa hoja antes de desplegar.

La implementación obtiene esta URL desde `VITE_SHEET_URL_AWARDS` o usa como valor predeterminado la URL CSV pública de `Shareables` acordada para el proyecto. La URL debe ser una publicación CSV de solo lectura (formato de Google Sheets `.../pub?gid=...&single=true&output=csv`). Tanto la URL predeterminada como cualquier valor `VITE_` se incluyen en el cliente y no deben contener credenciales ni considerarse privados. Publicar la pestaña únicamente si se acepta que las fechas registradas sean consultables por quien acceda a la web.

Configuración local: crear `.env.local` en la raíz y añadir `VITE_SHEET_URL_AWARDS=<URL_CSV_PUBLICADA>`. Vite lee esta variable al iniciar; reiniciar el servidor local después de cambiarla. El archivo `.env.local` está excluido de Git.

Configuración de despliegue: opcionalmente, definir `VITE_SHEET_URL_AWARDS` en el proveedor de hosting para sobrescribir el valor predeterminado. Si se configura, debe apuntar a la pestaña correcta y sus cabeceras deben incluir `equip` y `data_1`, `data_10`, `data_25`, `data_50`. El lector también acepta `fecha_*` y `date_*` como alias.

Las fechas deben tener un formato coherente, recomendado `YYYY-MM-DD` o `DD/MM/YYYY`; el agente debe elegir y documentar el formato que se acuerde en la hoja. Mostrar fechas localizadas en la interfaz sin perder el valor original.

El conteo no debe intentar inferir que, por recibir el recuerdo de 25, los recuerdos de 1 y 10 se entregaron. Cada fecha solo confirma la entrega correspondiente.

## Requisitos técnicos para los agentes

- Mantener componentes separados para la experiencia de escritorio y móvil; la consulta pública de shareables forma parte de la navegación móvil. Compartir lógica de datos donde sea razonable.
- Evitar duplicar fórmulas o reglas de conteo entre vistas. Crear una función de dominio para normalizar nombres y contar asistencias únicas por equipo.
- Cargar/parsear la tabla de recuerdos mediante una fuente CSV configurable siguiendo el patrón existente; no codificar datos personales en componentes.
- Abrir la consulta pública de shareables desde un control claro de la navegación móvil; no requerir parámetros de URL ni autenticación.
- Mantener una sola aplicación desplegable; no crear un backend solo para esta pantalla de consulta.
- Asegurar etiquetas accesibles, foco visible, contraste, estados anunciables, tamaños táctiles cómodos y soporte de teclado.
- No añadir dependencias sin necesidad clara.
- No modificar la vista de escritorio salvo ajustes imprescindibles de integración, y documentar cualquier desviación antes de aplicarla.

## Secuencia de trabajo sugerida

1. Verificar cabeceras, cobertura histórica, duplicados y publicación de las hojas actuales; acordar cabeceras/formato y permisos de lectura para la hoja de recuerdos.
2. Proponer un wireframe móvil para la vista estadística y la pantalla de consulta de recuerdos.
3. Implementar la capa de normalización/conteo y la carga de las tres fuentes.
4. Implementar y ajustar la vista móvil pública sin cambiar escritorio.
5. Implementar la pantalla pública de shareables en solo lectura y su acceso desde la navegación móvil.
6. Revisar visualmente móvil y escritorio, además de casos de datos vacíos, duplicados, errores y estados de carga.

## Criterios de aceptación

- En escritorio se conserva la vista estadística actual y sus interacciones.
- En móvil se abre automáticamente la experiencia móvil y se puede consultar el mismo conjunto de estadísticas/datos.
- La navegación y lectura esencial no dependen de scroll horizontal.
- La consulta de shareables está accesible desde la navegación móvil sin un parámetro especial.
- La búsqueda encuentra el equipo por nombre, tolerando diferencias de mayúsculas/minúsculas y espacios al inicio/final.
- El número mostrado equivale a pares únicos equipo-evento en la hoja de asistencia, tras excluir filas incompletas.
- Para cada equipo se muestran los hitos de 1, 10, 25 y 50 asistencias con estados distinguibles por texto y color: no disponible, disponible para reclamar y entregado con fecha.
- Un equipo sin fila de recuerdos puede consultarse y se presenta sin entregas registradas.
- La pantalla no escribe ni modifica ninguna hoja.
- Los estados de carga, fallo de red y datos inexistentes se distinguen con opciones de reintento cuando corresponda.

## Decisiones aún por cerrar al preparar la implementación

- Confirmar las cabeceras definitivas de `Shareables`.
- Confirmar el formato de fecha usado para entregas.
- Obtener la URL CSV publicada de la pestaña `Shareables` y confirmar que puede leerse desde navegador. Si no puede, revisar una alternativa de lectura segura antes de programar; no trasladar secretos al cliente.
- Validar que el CSV histórico contiene una fila por equipo/evento y revisar duplicados/casos de nombres renombrados.
- Aprobar el wireframe de la experiencia móvil antes de cerrar el diseño visual.
