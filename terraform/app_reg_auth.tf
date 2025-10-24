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


# Store Azure AD Audience in Key Vault (same as client ID)
resource "azurerm_key_vault_secret" "azure_entra_audience" {
  name         = "azure-entra-audience"
  value        = azuread_application.app.client_id
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_tenant_id" {
  name         = "AzureAd--TenantId"
  value        = local.tenant_id
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_client_id" {
  name         = "AzureAd--ClientId"
  value        = azuread_application.app.client_id
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_client_secret" {
  name         = "AzureAd--ClientSecret"
  value        = azuread_application_password.app.value
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_instance" {
  name         = "AzureAd--Instance"
  value        = "https://login.microsoftonline.com/"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_callback_path" {
  name         = "AzureAd--CallbackPath"
  value        = "/signin-oidc"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "azuread_audience" {
  name         = "AzureAd--Audience"
  value        = azuread_application.app.client_id
  key_vault_id = azurerm_key_vault.main.id
}
