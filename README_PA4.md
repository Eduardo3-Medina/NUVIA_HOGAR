# Nuvia Hogar — PA4: CRUD y optimización de consultas

Esta versión amplía el proyecto React + Express para el Producto Académico 4. Se incorporó MongoDB con Mongoose, persistencia de productos y pedidos, CRUD de productos, índices y un script de medición.

## Requisitos
- Node.js 18 o superior
- Docker Desktop (recomendado) o MongoDB local
- npm

## Inicio rápido en Windows (PowerShell)
1. Descomprime el proyecto y abre una terminal en la carpeta raíz.
2. Copia `server/.env.example` a `server/.env` (si usas MongoDB local, puedes dejar la URI por defecto).
3. Inicia MongoDB:
   ```powershell
   docker compose up -d
   ```
4. Instala dependencias:
   ```powershell
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
5. Inicia frontend y backend:
   ```powershell
   npm run dev
   ```
6. Abre `http://localhost:5173`.

El backend inicia en `http://localhost:3000`. Al conectarse por primera vez, carga los ocho productos de demostración si la colección está vacía.

## CRUD de productos
En el menú abre **Gestión** o visita `/admin/productos`.

- GET `/api/products`: lista con búsqueda, filtro, orden y paginación.
- GET `/api/products/:id`: consulta un producto.
- POST `/api/products`: crea un producto.
- PUT `/api/products/:id`: actualiza un producto.
- DELETE `/api/products/:id`: elimina un producto.

Ejemplo de POST:
```json
{
  "name": "Mesa auxiliar",
  "category": "decoracion",
  "categoryLabel": "Decoración",
  "price": 120.5,
  "image": "",
  "description": "Mesa compacta para sala",
  "tag": "Nuevo"
}
```

Parámetros de consulta:
`search`, `category`, `sort` (`name`, `price_asc`, `price_desc`, `newest`), `page`, `limit` (máximo 50).

## Optimizaciones incluidas
- Índice único para `id`.
- Índice compuesto `{ category: 1, price: 1 }` para filtro por categoría y rango de precio.
- Índice de texto sobre `name` y `description`.
- Índice compuesto `{ status: 1, createdAt: -1 }` para pedidos por estado y fecha.
- `select()` para proyección de campos.
- `lean()` para lecturas que solo requieren objetos simples.
- `skip/limit` para paginación.
- `Promise.all()` para ejecutar lectura de datos y conteo en paralelo.

## Medición
Con el backend instalado y MongoDB activo:
```powershell
npm --prefix server run benchmark
```
El script compara un escaneo de colección (`$natural`) con el índice compuesto y muestra `executionTimeMillis`, `totalDocsExamined`, `totalKeysExamined`, `nReturned` y etapa de ejecución. Ejecuta varias veces y registra los resultados reales en el informe; no uses cifras de ejemplo como resultados propios.

## Archivos importantes
- `server/src/models`: esquemas de MongoDB.
- `server/src/repositories`: acceso a datos.
- `server/src/services`: lógica de negocio.
- `server/src/controllers`: validación HTTP y respuestas.
- `server/src/routes`: endpoints.
- `client/src/components/ProductAdmin.jsx`: interfaz CRUD.
- `server/src/scripts/benchmark.js`: medición de consulta.

## Limitaciones académicas
La aplicación es una demostración. No incluye autenticación administrativa, pagos reales ni control de inventario. Los pedidos se guardan en MongoDB, pero su validación de productos toma los precios actuales de la colección. Los productos eliminados no borran pedidos históricos.
