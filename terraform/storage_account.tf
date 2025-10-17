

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
