# CareEase AI as one published website: Java serves both the API and the built React app on one port.
# Build:  docker build -t careease .
# Run:    docker run -p 8080:8080 careease        then open http://localhost:8080

# 1) build the React app
FROM node:22-slim AS web
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) compile the plain-Java backend (no build tool, no libraries) and run its self-tests
FROM eclipse-temurin:21-jdk AS java
WORKDIR /app/backend
COPY backend/src ./src
COPY backend/test ./test
RUN find src -name "*.java" > sources.txt \
 && javac -encoding UTF-8 --release 21 -d out @sources.txt \
 && find test -name "*.java" > tests.txt \
 && javac -encoding UTF-8 --release 21 -cp out -d test-out @tests.txt \
 && java -Dfile.encoding=UTF-8 -cp out:test-out careease.SelfTest

# 3) small runtime image
FROM eclipse-temurin:21-jre
WORKDIR /app/backend
COPY --from=java /app/backend/out ./out
COPY --from=web /app/frontend/dist /app/frontend/dist
RUN useradd --system --home /app careease && mkdir -p /app/backend/demo-data /app/backend/data && chown -R careease /app/backend
USER careease
ENV PORT=8080
EXPOSE 8080
# --demo: a public site is shared by every visitor, so it runs the fictional demo profile (never real health data).
# Its text files live inside the container and start fresh on every restart or redeploy.
CMD ["java", "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-cp", "out", "careease.Main", "--host", "0.0.0.0", "--web", "/app/frontend/dist", "--demo"]
