resource "azurerm_resource_group" "acr" {
  name     = local.azure_container_registry_rg_name
  location = azurerm_resource_group.main.location
}


resource "azurerm_container_registry" "acr" {
  name                = local.azure_container_registry_name
  resource_group_name = azurerm_resource_group.acr.name
  location            = azurerm_resource_group.acr.location
  sku                 = "Basic"
  admin_enabled       = true
}
