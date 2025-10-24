resource "azurerm_key_vault" "main" {
  name                = local.key_vault_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  tenant_id           = local.tenant_id
  sku_name            = "standard"
}

# Terraform/deployment principal - full management access
resource "azurerm_key_vault_access_policy" "terraform" {
  key_vault_id = azurerm_key_vault.main.id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = data.azurerm_client_config.current.object_id

  secret_permissions = [
    "Get",
    "List",
    "Set",
    "Delete",
    "Purge"
  ]
}

# Web app managed identity - read-only access
resource "azurerm_key_vault_access_policy" "web_app" {
  key_vault_id = azurerm_key_vault.main.id
  tenant_id    = local.tenant_id
  object_id    = azurerm_linux_web_app.web_app.identity[0].principal_id

  secret_permissions = [
    "Get",
    "List"
  ]
}

# JWT Settings in Key Vault
# Key Vault secret names use double hyphens (--) which are converted to colons (:) in .NET configuration
# JwtSettings--SecretKey becomes JwtSettings:SecretKey
# Note: JwtSettings--SecretKey is created by the jwt_secret module in jwt_secret.tf

resource "azurerm_key_vault_secret" "jwt_issuer" {
  name         = "JwtSettings--Issuer"
  value        = "https://${local.web_app_name}.azurewebsites.net"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "jwt_audience" {
  name         = "JwtSettings--Audience"
  value        = "https://${local.web_app_name}.azurewebsites.net"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "jwt_token_expiration_hours" {
  name         = "JwtSettings--TokenExpirationHours"
  value        = "1"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "jwt_token_name" {
  name         = "JwtSettings--TokenName"
  value        = "AuthToken"
  key_vault_id = azurerm_key_vault.main.id
}

