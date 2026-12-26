# form-for-us

Monorepo for the FresVeg platform.

| Folder | Contents | Imported from |
| --- | --- | --- |
| [`backend/`](backend/README.md) | Spring Boot API gateway and services (Maven, Docker Compose) | [farmforusngbackend](https://github.com/TechXplorers1/farmforusngbackend) |
| `frontend/` | React/Vite web app | [farmforusng](https://github.com/TechXplorers1/farmforusng) |
| [`infra/`](infra/README.md) | Terraform and pipelines for running everything on AWS | |

Each project keeps its own dependencies and configuration. Run its commands from its own folder.

## Backend

Requires JDK 25, Maven 3.9.x and Docker. Copy `backend/.env.example` to `backend/.env` and fill in the passwords first.

```bash
cd backend
mvn clean verify
bash scripts/start-local.sh
```

The API gateway listens on port 8080. Locally, verification codes are shown in the browser instead of being sent.

To make the first administrator, register in the web app and then run:

```bash
docker compose exec marketplace-service java -jar /app/app.jar --make-admin=you@example.com
```

## Frontend

Requires Node.js and the running backend.

```bash
cd frontend
npm ci
npm run dev
```

The web app runs on port 5173. Vite forwards `/api` requests to the gateway.
