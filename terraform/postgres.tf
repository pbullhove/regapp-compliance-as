
resource "random_password" "postgres" {
  length           = 32
  special          = true
  override_special = "!@#%&*"

  keepers = {
    version = tostring(local.postgre_database_password_version)
  }
}

resource "azurerm_key_vault_secret" "postgres_username" {
  name         = "postgres-admin-username"
  key_vault_id = azurerm_key_vault.main.id
  value        = azurerm_postgresql_flexible_server.db_server.administrator_login
}
resource "azurerm_key_vault_secret" "postgres_password" {
  name             = "postgres-admin-password"
  key_vault_id     = azurerm_key_vault.main.id
  value_wo         = random_password.postgres.result
  value_wo_version = local.postgre_database_password_version
}


resource "azurerm_key_vault_secret" "postgres_connection_string" {
  name             = "ConnectionStrings--postgres"
  value_wo         = "Host=${azurerm_postgresql_flexible_server.db_server.name}.postgres.database.azure.com;Database=${azurerm_postgresql_flexible_server_database.db.name};Port=5432;Username=${local.postgre_database_username_login};Password=${random_password.postgres.result};Ssl Mode=Require;Trust Server Certificate=true;"
  value_wo_version = local.postgre_database_password_version
  key_vault_id     = azurerm_key_vault.main.id
}


resource "azurerm_postgresql_flexible_server" "db_server" {
  name                = local.postgres_server_name
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  version             = "17" # newest
  administrator_login = local.postgre_database_username_login

  administrator_password = random_password.postgres.result

  storage_mb = 32768             # lowest available - 30 GB
  sku_name   = "B_Standard_B1ms" # cheapest available

  backup_retention_days        = 7
  geo_redundant_backup_enabled = false
  zone                         = "1" # Explicitly deploy in a single zone, cheaper
}

resource "azurerm_postgresql_flexible_server_database" "db" {
  name      = local.postgres_db_name
  server_id = azurerm_postgresql_flexible_server.db_server.id
  collation = "en_US.utf8"
  charset   = "utf8"

  lifecycle {
    prevent_destroy = true
  }
}

resource "azurerm_postgresql_flexible_server_firewall_rule" "local_pc" {
  for_each         = { for ip in local.postgre_whitelist_ips : ip.name => ip }
  name             = each.value.name
  server_id        = azurerm_postgresql_flexible_server.db_server.id
  start_ip_address = each.value.start_ip
  end_ip_address   = coalesce(each.value.end_ip, each.value.start_ip) # if end is not set, end becomes start as well.
}

# Backend web app outbound IP firewall rules
# Note: These IPs are only known after the web app is created
# Use 'terraform apply -target=azurerm_linux_web_app.api' first, then run full apply
resource "azurerm_postgresql_flexible_server_firewall_rule" "backend_app_service" {
  for_each         = toset(split(",", azurerm_linux_web_app.api.outbound_ip_addresses))
  name             = "backend-app-${replace(each.value, ".", "-")}"
  server_id        = azurerm_postgresql_flexible_server.db_server.id
  start_ip_address = each.value
  end_ip_address   = each.value
}
