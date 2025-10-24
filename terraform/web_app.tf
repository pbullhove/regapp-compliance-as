
resource "random_password" "jwt_secret" {
  length = 64
  upper  = true
  lower  = true
}

resource "azurerm_service_plan" "asp" {
  name                = local.web_app_service_plan_name
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  os_type             = "Linux"
  sku_name            = local.web_app_sku_name
}

resource "azurerm_linux_web_app" "web_app" {
  name                = local.web_app_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  service_plan_id     = azurerm_service_plan.asp.id


  site_config {
    app_command_line = ""
    application_stack {
      docker_registry_url      = "https://${azurerm_container_registry.acr.login_server}"
      docker_registry_username = azurerm_container_registry.acr.admin_username
      docker_registry_password = azurerm_container_registry.acr.admin_password
      docker_image_name        = local.web_app_container_image_name
    }
  }

  app_settings = {
    "DOCKER_ENABLE_CI"               = true,
    "KeyVault__Url"                  = azurerm_key_vault.main.vault_uri
    "ConnectionStrings__BlobStorage" = "DefaultEndpointsProtocol=https;AccountName=${azurerm_storage_account.storage.name};AccountKey=${azurerm_storage_account.storage.primary_access_key};EndpointSuffix=core.windows.net"
    "ConnectionStrings__postgres" = "Host=${azurerm_postgresql_flexible_server.db_server.name}.postgres.database.azure.com;Database=${azurerm_postgresql_flexible_server_database.db.name};Port=5432;Username=${local.postgre_database_username_login};Password=${random_password.postgres.result};Ssl Mode=Require;Trust Server Certificate=true;"
    #"ConnectionStrings__ApplicationInsights" = "var.application_insights_connection_string,"
    "API_URL"       = "https://${local.web_app_name}.azurewebsites.net"
    "Jwt__Secret"   = random_password.jwt_secret.result
    "Jwt__Issuer"   = "https://${local.web_app_name}.azurewebsites.net"
    "Jwt__Audience" = "https://${local.web_app_name}.azurewebsites.net"

    # Azure AD Authentication Settings
    "AzureAd__ClientId"  = local.auth.azure_entra_client_id
    "AzureAd__TenantId"  = local.auth.azure_entra_tenant_id
    "AzureAd__Audience"  = local.auth.azure_entra_audience
    "AzureAd__Instance"  = "https://login.microsoftonline.com/"

    # Auth Settings
    "AuthSettings__MaxFailedLoginAttempts"              = 5
    "AuthSettings__FailedLoginLockoutDurationMinutes"   = 15
  }

  identity {
    type = "SystemAssigned"
  }
}


resource "azurerm_container_registry_webhook" "api" {
  name                = local.azure_container_registry_web_hook_name
  resource_group_name = azurerm_resource_group.acr.name
  registry_name       = azurerm_container_registry.acr.name
  location            = azurerm_container_registry.acr.location

  actions = ["push"]
  scope   = local.web_app_container_image_name

  service_uri = "https://${azurerm_linux_web_app.web_app.site_credential.0.name}:${azurerm_linux_web_app.web_app.site_credential.0.password}@${azurerm_linux_web_app.web_app.name}.scm.azurewebsites.net/api/registry/webhook"
  status      = "enabled"

  custom_headers = {
    "Content-Type" = "application/json"
  }
}
