# Official Deno image
FROM denoland/deno:bin AS deno

# Stage 1: Build the JAR
FROM eclipse-temurin:25-jdk AS builder

COPY --from=deno /deno /usr/local/bin/deno
RUN chmod +x /usr/local/bin/deno

WORKDIR /project

# Copy Gradle wrapper and build scripts first to cache dependencies
COPY gradlew settings.gradle* build.gradle* ./
COPY gradle ./gradle

RUN chmod +x gradlew

# Downloads Gradle and caches dependencies
RUN ./gradlew dependencies --no-daemon

COPY src ./src

# Build everything
RUN ./gradlew bootJar --info --no-daemon


# Stage 2: Minimal runtime image
FROM eclipse-temurin:25-jre
WORKDIR /app

# Copy the built JAR from Gradle's default build output directory
COPY --from=builder /project/build/libs/eventsis-0.0.1.jar app.jar

EXPOSE 8080
EXPOSE 443

# Run the JAR and redirect STDOUT and STDERR to files
ENTRYPOINT ["sh", "-c", "exec java -Xmx4g -jar /app/app.jar > /app/log-out.txt 2> /app/log-err.txt"]
