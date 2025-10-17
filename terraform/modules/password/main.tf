
variable "key_vault_id" {
  type = string
}

variable "secret_name" {
  type = string
}

variable "secret_version" {
  type = number
}

ephemeral "random_password" "value" {
  length           = 32
  special          = true
  override_special = "!@#%&*"
}


resource "azurerm_key_vault_secret" "secret" {
  name             = var.secret_name
  key_vault_id     = var.key_vault_id
  value_wo         = ephemeral.random_password.value.result
  value_wo_version = var.secret_version
}


output "value" {
  value     = ephemeral.random_password.value
  ephemeral = true
}



