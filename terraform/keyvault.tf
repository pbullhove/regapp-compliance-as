resource "azurerm_key_vault" "main" {
  name                = local.key_vault_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  tenant_id           = local.tenant_id
  sku_name            = "standard"

  # Terraform/deployment principal - full management access
  access_policy {
    tenant_id = data.azurerm_client_config.current.tenant_id
    object_id = data.azurerm_client_config.current.object_id

    secret_permissions = [
      "Get",
      "List",
      "Set",
      "Delete",
      "Purge"
    ]
  }

  # Web app managed identity - read-only access
  access_policy {
    tenant_id = local.tenant_id
    object_id = azurerm_linux_web_app.web_app.identity[0].principal_id

    secret_permissions = [
      "Get",
      "List"
    ]
  }
}

