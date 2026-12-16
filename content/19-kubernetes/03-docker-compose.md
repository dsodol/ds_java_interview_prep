---
id: docker-compose
title: What is Docker Compose used for?
level: easy
java: any
---

## Short answer

To describe several containers that belong together in one file and start them with one command. It's ideal for your own computer: the application plus PostgreSQL, Kafka and Redis. For production with several servers, you use Kubernetes or a cloud service.

<details>
<summary><strong>Deep dive</strong></summary>

```
# compose.yaml
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:18
    environment: { POSTGRES_DB: shop, POSTGRES_PASSWORD: local-only }
    volumes: ["db-data:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
volumes:
  db-data:
```

```
docker compose up -d        docker compose logs -f app        docker compose down
```

**Good to know**

- The name of the service is also the host name: `db:5432`, not `localhost`.
- `depends_on` alone waits only until the container has *started*. Only with `service_healthy` does it wait until the database is ready.
- `down` keeps the volumes. `down -v` deletes them, and the data with them.

**Spring Boot and Compose:** with `spring-boot-docker-compose`, Boot starts the services from the file itself and sets the addresses.

| | Compose | Testcontainers |
|---|---|---|
| For | Working locally | Automatic tests |
| Started by | You | The test |
| State | Remains | Fresh each time |

</details>

## Likely follow-ups

- **How do you use different settings?** With a second file that overrides the first: `docker compose -f compose.yaml -f compose.test.yaml up`.
- **What is Docker Swarm?** Docker's own tool for several servers. It's simpler than Kubernetes but rarely used today.

## Common trap

Connecting to `localhost` from within a container. That's the container itself, not your computer.
