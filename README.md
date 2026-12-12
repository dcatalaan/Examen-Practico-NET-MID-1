# Gestión de Productos

Aplicación web con frontend en React, backend en .NET 10 y base de datos SQL Server. Incluye autenticación JWT, autorización por roles y CRUD de productos.

## Estructura

```
backend/
  Api/            API ASP.NET Core (.NET 10)
  Api.Tests/      Pruebas de integración (xUnit)
frontend/         React + Vite + Tailwind CSS + shadcn/ui
database/
  schema.sql      Creación de base de datos, tablas y datos iniciales
```

## Requisitos

- .NET SDK 10
- Node.js 20 o superior
- SQL Server 2019 o superior (Express, Developer o Docker)

## Base de datos

```powershell
sqlcmd -S localhost -E -C -i database/schema.sql
```

Con Docker:

```powershell
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Your_password123" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

```powershell
sqlcmd -S localhost -U sa -P "Your_password123" -C -i database/schema.sql
```

Usuarios creados por el script:

| Email | Contraseña | Rol |
|---|---|---|
| admin@demo.com | Admin123* | Admin |
| user@demo.com | User123* | User |

## Backend

La cadena de conexión está en `backend/Api/appsettings.json` (`ConnectionStrings:Default`). Para Docker:

```
Server=localhost,1433;Database=ProductosDb;User Id=sa;Password=Your_password123;TrustServerCertificate=True
```

La clave JWT de desarrollo está en `appsettings.Development.json`. En otros entornos debe definirse fuera del repositorio:

```powershell
$env:Jwt__Key = ""
```

Ejecutar:

```powershell
cd backend; dotnet dev-certs https --trust; dotnet run --project Api --launch-profile https
```

La API queda en `https://localhost:7211`.

### Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/auth/login | Público |
| GET | /api/products | Autenticado |
| GET | /api/products/{id} | Autenticado |
| POST | /api/products | Admin |
| PUT | /api/products/{id} | Admin |
| DELETE | /api/products/{id} | Admin |
| GET | /api/product-types | Autenticado |

## Frontend

La URL de la API se configura en `frontend/.env` (`VITE_API_URL`).

```powershell
cd frontend; npm install; npm run dev
```

La aplicación queda en `http://localhost:5173`.

## Pruebas

Backend (base de datos en memoria, no requiere SQL Server):

```powershell
cd backend; dotnet test
```

Frontend:

```powershell
cd frontend; npm test
```
## Seguridad

- Contraseñas almacenadas con BCrypt.
- JWT firmado con HMAC-SHA256, validando emisor, audiencia, firma y expiración.
- Endpoints protegidos con `[Authorize]`; crear, editar y eliminar requieren rol `Admin`.
- Límite de 5 intentos de login por minuto por IP.
- Mensaje de error genérico y tiempo de respuesta constante ante usuario inexistente.
- CORS restringido al origen del frontend, HTTPS, HSTS y cabeceras de seguridad.
- Validación de datos en servidor (DataAnnotations) y en cliente.
- Rutas del frontend protegidas por sesión y por rol; el token se elimina al expirar o al recibir 401.
