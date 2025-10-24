

resource "azurerm_service_plan" "asp" {
  name                = local.web_app_service_plan_name
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  os_type             = "Linux"
  sku_name            = local.web_app_sku_name
}

resource "azurerm_linux_web_app" "web_app" {
  name                = local.web_app_backend_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  service_plan_id     = azurerm_service_plan.asp.id


  site_config {
    app_command_line = ""
    application_stack {
      docker_registry_url      = "https://${azurerm_container_registry.acr.login_server}"
      docker_registry_username = azurerm_container_registry.acr.admin_username
      docker_registry_password = azurerm_container_registry.acr.admin_password
      docker_image_name        = local.backend_container_image_name
    }
  }

  app_settings = {
    "DOCKER_ENABLE_CI" = true,
    "KeyVault__Url"    = azurerm_key_vault.main.vault_uri
    # Connection strings are read from Key Vault via AddAzureKeyVault in Program.cs
    #"ConnectionStrings__ApplicationInsights" = "var.application_insights_connection_string,"
    "API_URL" = "https://${local.web_app_backend_name}.azurewebsites.net"

    # Azure AD Authentication Settings
    "AzureAd__ClientId" = local.auth.azure_entra_client_id
    "AzureAd__TenantId" = local.auth.azure_entra_tenant_id
    "AzureAd__Audience" = local.auth.azure_entra_audience
    "AzureAd__Instance" = "https://login.microsoftonline.com/"

    # Auth Settings
    "AuthSettings__MaxFailedLoginAttempts"            = 5
    "AuthSettings__FailedLoginLockoutDurationMinutes" = 15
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
  scope   = local.backend_container_image_name

  service_uri = "https://${azurerm_linux_web_app.web_app.site_credential.0.name}:${azurerm_linux_web_app.web_app.site_credential.0.password}@${azurerm_linux_web_app.web_app.name}.scm.azurewebsites.net/api/registry/webhook"
  status      = "enabled"

  custom_headers = {
    "Content-Type" = "application/json"
  }
}
