
module "jwt_secret" {
  source         = "./modules/password"
  key_vault_id   = azurerm_key_vault.main.id
  secret_name    = "JwtSettings--SecretKey"
  secret_version = 1
}
