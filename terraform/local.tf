locals {
  azure_region        = "norwayeast"
  resource_group_name = "regapp-prod-rg"
  subscription_id     = "d1d6397d-3a4e-471b-9520-07c27433ae57" # Regapp Subscription
  tenant_id           = "e0dd2e65-6f2e-4c2f-bfed-5e71642d3883" # Peter Bull's tenant
  key_vault_name      = "regapp-prod-001-kv"

  postgres_db_name                  = "prod"
  postgres_server_name              = "regapp-prod-db-pgsql-server"
  postgre_database_username_login   = "psqladmin"
  postgre_database_password_version = 1 # change to rotate

  web_app_backend_name  = "regapp-api"
  web_app_frontend_name = "regapp-app"
  web_app_sku_name      = "B1"

  backend_container_image_name  = "api:latest"
  frontend_container_image_name = "frontend:latest"

  web_app_service_plan_name              = "regapp-prod-appserviceplan"
  azure_container_registry_web_hook_name = "regappapilatestwebhook"
  azure_container_registry_rg_name       = "regapp-container-registry-rg"
  azure_container_registry_name          = "regappcontainerregistry001"

  storage_account_name = "regappfiles001st"


  gh_owner = "compliance-no"
  gh_repo  = "RegApp"

  auth = {
    # Azure AD options from app registration
    azure_entra_client_id = azuread_application.app.client_id
    azure_entra_tenant_id = local.tenant_id
    azure_entra_audience  = azuread_application.app.client_id # same as client id
  }

  postgre_whitelist_ips = [
    {
      start_ip = "178.232.143.2"
      end_ip   = "178.232.143.2"
      name     = "peter-ing-12"
    },
    {
      start_ip = "178.232.234.130"
      end_ip   = "178.232.234.130"
      name     = "peter-ing-12-air"
    }
  ]
}
