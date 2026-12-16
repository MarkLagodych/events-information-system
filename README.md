# Events Information System

Full-stack event discovery and management platform for creating, discovering, and attending events.

Made with Java 25, TypeScript,
Spring Boot, PostgreSQL,
Deno, React, Tailwind, React Router, TanStack Query,
Vite, Gradle, and Docker Compose.

The backend uses domain-driven design and hexagonal architecture.

The frontend is a single-page application (SPA) that uses feature-sliced architecture
and atomic design.

![home](./docs/screenshots/home.png)
![event-detail](./docs/screenshots/event-detail.png)
![event-moderation](./docs/screenshots/event-moderation.png)
![user-management](./docs/screenshots/user-management.png)

## Build & run

> For a simpler containerized build with Docker, see [Deploy](#deploy).

Install [Deno 2](https://deno.com/) and
[Java 25](https://www.oracle.com/java/technologies/downloads).

1. **Build:**
   ```sh
   ./gradlew bootJar
   ```
   - On Windows:
     ```cmd
     gradlew.bat bootJar
     ```
2. **Set up the run configuration:** Duplicate
   [config/template-application.properties](./config/template-application.properties)
   and rename it to `application.properties`. Fill in all the secrets.
3. **Set up the database:** Look up the parameters in
   [template-postgres.env](./config/template-postgres.env) and create a
   PostgreSQL database accordingly.
4. **Run:**
   ```sh
   java -jar build/libs/eventsis-0.0.1.jar
   ```

## Deploy

1. **Configure:** In the [config](./config) directory, duplicate all the
   `template-*` files and remove the `template-` prefix. Fill in all the
   secrets.
2. **Build the image:**
   ```sh
   docker compose build
   ```

### Local deployment

```sh
docker compose up -d
```

### Remote deployment

The image depends on the following files. They need to be copied to the
deployment server.

- `docker-compose.yaml`
- `config/postgres.env`
- `config/application.properties`

Additionally, if you are using HTTPS, you also need the SSL certificate and
private key files:

- `fullchain.pem`
- `private.key`

To package the image and copy it to the server, you can use:

```sh
docker save -o eventsis.tar events-information-system-app:latest postgres:18.4-trixie
```

To unpack the image on the server, use:

```sh
docker load -i eventsis.tar
```

Run the pre-built image on the server with:

```sh
docker compose up -d --no-build
```

## Develop

1. Start the frontend build daemon (watches for file changes and recompiles on
   the fly):
   ```sh
   cd src/frontend
   deno run dev
   ```
2. Run the backend:
   ```sh
   ./gradlew bootRun
   ```

Every time you change something in the frontend, simply reload the page in the
browser.

### Static assets

Place all static assets in
[`src/main/resources/static`](./src/main/resources/static/) so that they get
included in the final JAR file.

### Useful VSCode extensions

- [Deno support](https://marketplace.visualstudio.com/items?itemName=denoland.vscode-deno)
- [EditorConfig support](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig)
- [Todo Tree](https://marketplace.visualstudio.com/items?itemName=Gruntfuggly.todo-tree)

Also, for backend development:

- [Java & Gradle support](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack)
- [Spotless Java formatter integration](https://marketplace.visualstudio.com/items?itemName=richardwillis.vscode-spotless-gradle)

## Teacher export

```sh
zip xbajzip00.zip $(git ls-files) -x docs/**/*
```
