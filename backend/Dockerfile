FROM eclipse-temurin:21-jdk AS java

FROM python:3.11-slim

# Install Java 21
COPY --from=java /opt/java/openjdk /opt/java/openjdk

ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="${JAVA_HOME}/bin:${PATH}"
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Tectonic: the LaTeX compiler behind the Resume Studio (static build, no TeX Live install needed)
ARG TECTONIC_VERSION=0.15.0
ENV TECTONIC_CACHE_DIR=/app/.tectonic-cache
RUN python -c "import urllib.request,tarfile,io; u='https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%40${TECTONIC_VERSION}/tectonic-${TECTONIC_VERSION}-x86_64-unknown-linux-musl.tar.gz'; tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(u).read())).extract('tectonic','/usr/local/bin')"     && chmod +x /usr/local/bin/tectonic

# Copy backend source code
COPY . .

# Fetch the LaTeX packages the resume templates use at build time, so a student's first compile is fast
RUN mkdir -p /tmp/warm && cp data/latex_warmup.tex /tmp/warm/main.tex     && tectonic -X compile --untrusted --outdir /tmp/warm /tmp/warm/main.tex && rm -rf /tmp/warm

# Start FastAPI
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "10000"]
