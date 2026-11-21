FROM eclipse-temurin:25-jre-alpine

WORKDIR /app

# Copy the built JAR from Gradle's default build output directory
COPY build/libs/eventsis-0.0.1.jar app.jar

EXPOSE 8080
EXPOSE 443

# Run the JAR and redirect STDOUT and STDERR to files
ENTRYPOINT ["sh", "-c", "exec java -Xmx4g -jar /app/app.jar > /app/log-out.txt 2> /app/log-err.txt"]
