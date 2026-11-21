# Events Information System

Authors:
- Patrik Bajzík (260266, xbajzip00)
- Mark Lagodych (272020, xlagodm00)
- Frederik Heck (260441, xheckfr00)

## Task

See the [Moodle course](https://moodle.vut.cz/mod/page/view.php?id=707585).

## Build & run

Install [Deno 2](https://deno.com/) and [Java 25](https://www.oracle.com/java/technologies/downloads).

1. Build:
     ```sh
     ./gradlew bootJar
     ```
    - On Windows:
        ```cmd
        gradlew.bat bootJar
        ```
2. Set up the run configuration:
   Duplicate [config/template-application.properties](./config/template-application.properties)
   and rename it to `application.properties`.
   Fill in all the secrets.
3. Run:
    ```sh
    java -jar build/libs/eventsis-0.0.1.jar
    ```

## Deploy

First, [build and set up the run configuration](#build--run).

Install Docker.

1. Set up the Postgres configuration:
   Duplicate [config/template-postgres.env](./config/template-postgres.env) and rename it to `postgres.env`.
   Fill in the Postgres secrets.
2. Build the image:
   ```sh
   docker compose build
   ```
3. To run the image on the deployment server, you need to copy the following files:
   - `docker-compose.yaml`
   - `config/postgres.env`
   - `config/application.properties`

   Additionally, if you are using HTTPS, you also need the SSL certificate and private key files:
   - `fullchain.pem`
   - `private.key`
4. Run the image:
   ```sh
   docker compose up -d --no-build
   ```

## Develop

1. Start the frontend build daemon (watches for file changes and recompiles on the fly):
    ```sh
    cd src/frontend
    deno run dev
    ```
2. Run the backend:
    ```sh
    ./gradlew bootRun
    ```

Every time you change something in the frontend, simply reload the page in the browser.

### Static assets

Place all static assets in [`src/main/resources/static`](./src/main/resources/static/) so that they
get included in the final JAR file.

### Useful VSCode extensions

- [Deno support](https://marketplace.visualstudio.com/items?itemName=denoland.vscode-deno)
- [EditorConfig support](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig)
- [Todo Tree](https://marketplace.visualstudio.com/items?itemName=Gruntfuggly.todo-tree)

Also, for backend development:
- [Java & Gradle support](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack)
- [Spotless Java formatter integration](https://marketplace.visualstudio.com/items?itemName=richardwillis.vscode-spotless-gradle)
