# form-for-us

Monorepo for the FresVeg platform.

| Folder | Contents | Imported from |
| --- | --- | --- |
| [`backend/`](backend/README.md) | Spring Boot API gateway and domain services (Maven, Docker Compose) | [farmforusngbackend](https://github.com/TechXplorers1/farmforusngbackend) |
| `frontend/` | React/Vite web app, plus its Express API in `frontend/server/` | [farmforusng](https://github.com/TechXplorers1/farmforusng) |
| [`infra/`](infra/README.md) | Terraform and pipelines for running everything on AWS | |

Each project keeps its own dependencies and configuration. Run its commands from its own folder.

## Backend

Requires JDK 25, Maven 3.9.x and Docker. Copy `backend/.env.example` to `backend/.env` and fill in the passwords first.

```bash
cd backend
mvn clean verify
bash scripts/start-local.sh
```

The API gateway listens on port 8080.

## Frontend

Requires Node.js and a PostgreSQL database for the Express API.

```bash
cd frontend
npm ci
npm run dev:all
```

The web app runs on port 5173 and the Express API on port 5000. Vite forwards other `/api` requests to the gateway on port 8080.
