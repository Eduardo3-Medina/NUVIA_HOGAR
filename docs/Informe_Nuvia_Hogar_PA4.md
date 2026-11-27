# Producto Académico n.° 4 — Nuvia Hogar
## CRUD y optimización de consultas en MongoDB

**Estudiante:** __________________________  
**Docente:** ____________________________  
**Asignatura:** Programación Web  
**Fecha:** ______________________________

## Resumen
Nuvia Hogar es una tienda virtual académica orientada a la presentación y gestión de productos para el hogar. En esta versión se amplía la arquitectura React + Express mediante MongoDB y Mongoose para incorporar persistencia, operaciones CRUD y estrategias de optimización de consultas.

La optimización se aborda mediante índices, proyección de campos, paginación, consultas `lean()` y medición con `explain("executionStats")`. Los resultados cuantitativos deben registrarse después de ejecutar el benchmark en el entorno local.

## 1. Introducción
La capa de persistencia influye en la capacidad de respuesta de una aplicación web. Cuando una consulta recupera documentos innecesarios, realiza un escaneo completo o devuelve demasiados registros, aumenta el trabajo del servidor y el tiempo de respuesta. Por ello, este proyecto aplica técnicas de diseño de consultas y uso de índices sobre una base de datos NoSQL.

## 2. Descripción de la aplicación
Nuvia Hogar es una tienda virtual que presenta productos de decoración, cocina, organización y dormitorio. El usuario puede explorar el catálogo, buscar y filtrar productos, agregarlos al carrito y registrar un pedido de demostración. Se incorporó una pantalla de gestión para realizar el CRUD desde la interfaz.

- Frontend: React, React Router, Vite y Bootstrap.
- Backend: Node.js y Express mediante API REST.
- Persistencia: MongoDB con Mongoose.
- Comunicación: Fetch API mediante un módulo de servicios.
- Gestión: `/admin/productos` permite crear, listar, actualizar y eliminar productos.

## 3. Arquitectura
`React UI → Fetch API → Express Routes → Controllers → Services → Repositories → MongoDB`

Las rutas reciben solicitudes HTTP. Los controladores validan los datos y construyen respuestas. Los servicios implementan reglas de negocio y coordinan operaciones. Los repositorios encapsulan consultas Mongoose. Los modelos definen la estructura e índices.

## 4. Modelo de datos
Producto: `id, name, category, categoryLabel, price, image, description, tag, createdAt, updatedAt`.

Pedido: `orderNumber, customer, items[], subtotal, total, status, createdAt, updatedAt`.

El identificador numérico `id` conserva compatibilidad con el carrito. MongoDB genera además su identificador interno `_id`.

## 5. Funcionalidades CRUD
| Operación | Método y endpoint | Descripción |
|---|---|---|
| Crear | POST `/api/products` | Registra un producto validado. |
| Leer | GET `/api/products` y GET `/api/products/:id` | Lista productos o consulta uno. |
| Actualizar | PUT `/api/products/:id` | Modifica campos permitidos. |
| Eliminar | DELETE `/api/products/:id` | Elimina el producto seleccionado. |

La lista acepta `search`, `category`, `sort`, `page` y `limit` (máximo 50).

## 6. Desafíos de optimización
- Escaneo de documentos cuando el filtro no utiliza un índice.
- Lectura de campos que la interfaz no necesita.
- Recuperación de todo el catálogo en una sola respuesta.
- Búsqueda de texto en nombre y descripción.
- Ordenamiento y filtrado por categoría y precio.
- Tiempos muy pequeños en conjuntos de datos de demostración, que pueden ocultar diferencias estables.

## 7. Estrategias aplicadas
### Índices
- Producto: `{ id: 1 }` único.
- Producto: `{ category: 1, price: 1 }` compuesto.
- Producto: índice de texto sobre `name` y `description`.
- Pedido: `{ status: 1, createdAt: -1 }` compuesto.

El índice único de `id` permite localizar un producto y evita duplicados. El índice compuesto category-price está diseñado para filtrar por categoría y rango de precio. El índice de texto facilita búsquedas en nombre y descripción. El índice status-createdAt apoya consultas de pedidos por estado y fecha.

### Proyección
`select('id name category categoryLabel price image description tag')` limita los campos transferidos.

### Paginación
`skip((page - 1) * limit).limit(limit)` evita entregar todos los documentos en una única respuesta.

### Consultas lean
`lean()` devuelve objetos simples en lecturas que no requieren seguimiento de cambios de Mongoose.

### Ejecución concurrente
`Promise.all([query, Product.countDocuments(filter)])` ejecuta consulta y conteo concurrentemente.

## 8. Herramientas
MongoDB, Mongoose, `explain("executionStats")`, Docker Compose, Node.js, Express, React y Fetch API.

## 9. Metodología antes y después
El script `server/src/scripts/benchmark.js` compara una consulta con escaneo natural de colección (`$natural`) y la misma consulta usando el índice compuesto `category_1_price_1`. Registra `executionTimeMillis`, `totalDocsExamined`, `totalKeysExamined`, `nReturned` y etapa de ejecución.

Para resultados representativos, ejecutar con un volumen de datos mayor, repetir varias veces y comparar la mediana. Los tiempos dependen del hardware y la caché.

## 10. Resultados
Completar con los valores reales del comando `npm --prefix server run benchmark`. No consignar cifras ficticias.

| Métrica | Antes (scan) | Después (índice) | Observación |
|---|---|---|---|
| executionTimeMillis | Por medir | Por medir | Registrar salida |
| totalDocsExamined | Por medir | Por medir | Registrar salida |
| totalKeysExamined | Por medir | Por medir | Registrar salida |
| nReturned | Por medir | Por medir | Registrar salida |
| Etapa de ejecución | Por medir | Por medir | Registrar salida |

## 11. Plan de pruebas funcionales
- GET `/api/products` lista catálogo y metadatos de paginación.
- GET `/api/products/:id` devuelve producto o 404.
- POST crea producto y responde 201.
- PUT actualiza producto.
- DELETE elimina producto.
- La pantalla Gestión ejecuta operaciones CRUD.
- Los pedidos se guardan en MongoDB.

Estos son casos de prueba propuestos; deben ejecutarse en el equipo local y documentarse con capturas de la aplicación y la salida del benchmark.

## 12. Conclusiones
MongoDB y Mongoose incorporan persistencia real al catálogo y a los pedidos. La separación por rutas, controladores, servicios, repositorios y modelos mejora la mantenibilidad. Los índices, proyección, paginación y `lean()` reducen trabajo innecesario. `explain("executionStats")` permite evaluar las mejoras con métricas objetivas, siempre que se utilice un volumen suficiente y se registren resultados reales.

## 13. Ejecución
1. Copiar `server/.env.example` a `server/.env`.
2. Iniciar MongoDB: `docker compose up -d`.
3. Instalar dependencias de raíz, servidor y cliente con `npm install`.
4. Ejecutar `npm run dev` y abrir `http://localhost:5173`.
5. Abrir Gestión para probar CRUD.
6. Ejecutar `npm --prefix server run benchmark` y completar la tabla.

## 14. Referencias
- Universidad Continental. Programación Web. Evaluación para el consolidado 2: Producto Académico n.° 4.
- MongoDB Documentation. https://www.mongodb.com/docs/
- Mongoose Documentation. https://mongoosejs.com/docs/
