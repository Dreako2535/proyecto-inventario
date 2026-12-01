# Inventario de productos — Ingeniería de Software III

Proyecto con **backend por capas** (Sesión 6) y **frontend integrado** (Sesión 11).

**Entidad elegida: `Producto`.** Sistema de inventario para un pequeño negocio: permite registrar productos con nombre, categoría, precio, stock y descripción, y mantenerlos actualizados.

## Estructura

```
proyecto-inventario/
├── backend/
│   ├── src/
│   │   ├── app.js                              # Express, CORS, middlewares y errores
│   │   ├── db/database.js                      # Conexión SQLite + creación de tablas
│   │   ├── routes/producto.routes.js           # Endpoints
│   │   ├── controllers/producto.controller.js  # req/res y códigos HTTP
│   │   ├── services/producto.service.js        # Reglas de negocio y validaciones
│   │   ├── repositories/producto.repository.js # SQL parametrizado
│   │   └── utils/AppError.js
│   ├── data/app.db                             # Se genera automáticamente
│   ├── .env  /  .env.example
│   └── package.json
└── frontend/
    ├── index.html
    ├── styles.css
    ├── app.js                                  # fetch, validaciones, alertas
    └── package.json
```

## Cómo ejecutarlo (dos terminales)

**Terminal 1 — Backend** (http://localhost:3000)

```bash
cd backend
npm install
npm run dev
```

**Terminal 2 — Frontend** (http://localhost:5500)

```bash
cd frontend
npm run dev
```

> También puedes abrir `frontend/index.html` con la extensión Live Server de VS Code.
> El backend ya tiene `cors` configurado en `app.js`, por lo que el frontend puede usar otro puerto.

## API REST

| Operación | Método | Endpoint | Código |
|---|---|---|---|
| Listar todos | GET | `/api/productos` | 200 |
| Consultar por ID | GET | `/api/productos/:id` | 200 / 404 |
| Crear | POST | `/api/productos` | 201 / 400 |
| Actualizar | PUT / PATCH | `/api/productos/:id` | 200 / 400 / 404 |
| Eliminar | DELETE | `/api/productos/:id` | 204 / 404 |

### Validaciones (capa de servicios)
- `nombre`: obligatorio, 2 a 100 caracteres y único (sin distinguir mayúsculas).
- `categoria`: obligatoria.
- `precio`: número mayor o igual a 0.
- `stock`: entero mayor o igual a 0 (por defecto 0).
- `descripcion`: opcional, máximo 300 caracteres.
- `id` en la URL: entero positivo.

## Pruebas con cURL

**1. Camino feliz: 201 Created**
```bash
curl -i -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Teclado mecánico","categoria":"Periféricos","precio":185000,"stock":12,"descripcion":"Switch rojo"}'
```

**2. Validación: 400 Bad Request (datos incompletos)**
```bash
curl -i -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"A"}'
```

**3. No encontrado: 404 Not Found**
```bash
curl -i http://localhost:3000/api/productos/9999
```

**Otras operaciones**
```bash
curl -i http://localhost:3000/api/productos
curl -i http://localhost:3000/api/productos/1
curl -i -X PUT http://localhost:3000/api/productos/1 \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Teclado mecánico","categoria":"Periféricos","precio":175000,"stock":10}'
curl -i -X DELETE http://localhost:3000/api/productos/1
```

## Funcionalidades del frontend
- Tabla dinámica con los registros de SQLite (GET).
- Formulario modal para crear y editar (POST / PUT) con validación del lado del cliente.
- Botón de eliminar con confirmación previa (DELETE).
- Alertas verdes para 200/201/204 y rojas para 400/404 o fallo de conexión.
- Se marca el stock bajo (5 unidades o menos).

## Demostración sugerida
1. Crear un producto en el formulario y verlo aparecer en la tabla.
2. Editarlo y comprobar el cambio.
3. Eliminarlo y confirmar.
4. Verificar en la base de datos: `sqlite3 backend/data/app.db "SELECT * FROM productos;"`
