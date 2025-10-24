
# Frontend web app uses the same service plan as backend (defined in web_app_backend.tf)

resource "azurerm_linux_web_app" "web_app_frontend" {
  name                = local.web_app_frontend_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  service_plan_id     = azurerm_service_plan.asp.id


  site_config {
    app_command_line = ""
    application_stack {
      docker_registry_url      = "https://${azurerm_container_registry.acr.login_server}"
      docker_registry_username = azurerm_container_registry.acr.admin_username
      docker_registry_password = azurerm_container_registry.acr.admin_password
      docker_image_name        = local.frontend_container_image_name
    }
  }

  app_settings = {
    "DOCKER_ENABLE_CI" = true,
    "VITE_API_URL"     = "https://${local.web_app_backend_name}.azurewebsites.net"
  }

  identity {
    type = "SystemAssigned"
  }
}


resource "azurerm_container_registry_webhook" "frontend" {
  name                = "regappfrontendlatestwebhook"
  resource_group_name = azurerm_resource_group.acr.name
  registry_name       = azurerm_container_registry.acr.name
  location            = azurerm_container_registry.acr.location

  actions = ["push"]
  scope   = local.frontend_container_image_name

  service_uri = "https://${azurerm_linux_web_app.web_app_frontend.site_credential.0.name}:${azurerm_linux_web_app.web_app_frontend.site_credential.0.password}@${azurerm_linux_web_app.web_app_frontend.name}.scm.azurewebsites.net/api/registry/webhook"
  status      = "enabled"

  custom_headers = {
    "Content-Type" = "application/json"
  }
}
