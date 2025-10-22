# syntax=docker/dockerfile:1

# ---- Runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

# ---- Build ----
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy just the project first (better cache)
COPY backend/API/Api.csproj backend/API/
RUN dotnet restore backend/API/Api.csproj

# Copy the rest of the app
COPY backend/API/. backend/API/
RUN dotnet publish backend/API/Api.csproj -c Release -o /out --no-restore

# ---- Final ----
FROM base AS final
WORKDIR /app
COPY --from=build /out .
CMD ["sh","-c","dotnet /app/Api.dll"]
