

resource "azurerm_storage_account" "storage" {
  name                     = local.storage_account_name
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"
  is_hns_enabled           = "true"
  lifecycle {
    prevent_destroy = true
  }
}

resource "azurerm_storage_container" "container" {
  name               = "main"
  storage_account_id = azurerm_storage_account.storage.id
  lifecycle {
    prevent_destroy = true
  }
}

# Store Blob Storage connection string in Key Vault as write-only
resource "azurerm_key_vault_secret" "blob_storage_connection_string" {
  name             = "ConnectionStrings--BlobStorage"
  value_wo         = "DefaultEndpointsProtocol=https;AccountName=${azurerm_storage_account.storage.name};AccountKey=${azurerm_storage_account.storage.primary_access_key};EndpointSuffix=core.windows.net"
  value_wo_version = 1
  key_vault_id     = azurerm_key_vault.main.id
}
