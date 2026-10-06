# syntax=docker/dockerfile:1

FROM eclipse-temurin:25-jdk

WORKDIR /app

COPY gradlew .
COPY gradle gradle

RUN chmod +x gradlew
RUN ./gradlew --version

COPY . .

ENTRYPOINT ["./gradlew", "bootRun"]
