# Run with docker

cd to repo root

```
docker build -t regapp-api -f backend/API/Dockerfile .
```

For connecting to the local MySql on your (Peter's) computer.
Will be updated to be a key vault secret with postgres in the cloud server soon.

```
docker run --rm -p 8080:8080 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  regapp-api
```
