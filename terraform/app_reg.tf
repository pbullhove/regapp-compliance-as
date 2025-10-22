# Azure App Registration
resource "azuread_application" "app" {
  display_name = "RegApp Application"
  owners       = [data.azuread_client_config.current.object_id]

  web {
    redirect_uris = []

    implicit_grant {
      access_token_issuance_enabled = false
      id_token_issuance_enabled     = false
    }
  }

  required_resource_access {
    resource_app_id = "00000003-0000-0000-c000-000000000000" # Microsoft Graph

    resource_access {
      id   = "e1fe6dd8-ba31-4d61-89e7-88639da4683d" # User.Read
      type = "Scope"
    }
  }
}

# Service Principal for the App Registration
resource "azuread_service_principal" "app" {
  client_id                    = azuread_application.app.client_id
  app_role_assignment_required = false
  owners                       = [data.azuread_client_config.current.object_id]
}

# Client Secret for the App Registration
resource "azuread_application_password" "app" {
  application_id = azuread_application.app.id
  display_name   = "terraform-generated-secret"
}

# Data source for current Azure AD config
data "azuread_client_config" "current" {}

# Store Client ID in Key Vault
resource "azurerm_key_vault_secret" "app_client_id" {
  name         = "regapp-application-clientid"
  value        = azuread_application.app.client_id
  key_vault_id = azurerm_key_vault.main.id
}

# Store Client Secret in Key Vault
resource "azurerm_key_vault_secret" "app_client_secret" {
  name         = "regapp-application-clientsecret"
  value        = azuread_application_password.app.value
  key_vault_id = azurerm_key_vault.main.id
}
