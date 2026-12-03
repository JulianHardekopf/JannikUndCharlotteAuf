# syntax=docker/dockerfile:1

# ---------- 1) Frontend bauen ----------
FROM node:20-alpine AS frontend
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- 2) Backend bauen (Frontend landet als statische Ressourcen im JAR) ----------
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /build/backend
COPY backend/pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY backend/src ./src
COPY --from=frontend /build/frontend/dist ./src/main/resources/static
# Tests laufen lokal bzw. in CI (./mvnw verify); hier nur paketieren
RUN mvn -B -q package -DskipTests

# ---------- 3) Schlanke Laufzeit ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# Hinweis: läuft bewusst als root, weil Railway Volumes root gehören und sonst nicht beschreibbar sind.
RUN mkdir -p /data/uploads
COPY --from=backend /build/backend/target/app.jar app.jar

ENV APP_UPLOAD_DIR=/data/uploads \
    COOKIE_SECURE=true \
    JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC -Djava.awt.headless=true"

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
