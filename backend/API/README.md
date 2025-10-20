# Run with docker

cd to repo root

```
docker build --pull --no-cache \
  -t regapp-api \
  -f backend/API/Dockerfile .

```

For connecting to the local MySql on your (Peter's) computer.
Will be updated to be a key vault secret with postgres in the cloud server soon.

```
docker run --rm -p 8080:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e ConnectionStrings__DefaultConnection="Server=host.docker.internal;Port=3306;Database=TodoDb;User=root;Password=;SslMode=None" \
  regapp-api
```
