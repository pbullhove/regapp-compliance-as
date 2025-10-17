terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "4.49.0"
    }
  }

  # Backend configuration - this is where the tfstate is stored.
  backend "azurerm" {
    subscription_id      = "d1d6397d-3a4e-471b-9520-07c27433ae57"
    resource_group_name  = "terraform-state-rg"
    storage_account_name = "terraformstate001st"
    container_name       = "tf-state"
    key                  = "regapp.tfstate"
  }
}

provider "azurerm" {
  subscription_id = local.subscription_id
  features {}
}

data "azurerm_client_config" "current" {}
