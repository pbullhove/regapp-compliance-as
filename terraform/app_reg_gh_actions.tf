# Azure App Registration
resource "azuread_application" "gh_actions" {
  display_name = "Github Actions Application"
  owners       = [data.azuread_client_config.current.object_id]

  web {
    redirect_uris = []

    implicit_grant {
      access_token_issuance_enabled = false
      id_token_issuance_enabled     = false
    }
  }

  required_resource_access {
    resource_app_id = "00000003-0000-0000-c000-000000000000" # Microsoft Graph

    resource_access {
      id   = "e1fe6dd8-ba31-4d61-89e7-88639da4683d" # User.Read
      type = "Scope"
    }
  }
}

# Service Principal for the App Registration
resource "azuread_service_principal" "gh_actions" {
  client_id                    = azuread_application.gh_actions.client_id
  app_role_assignment_required = false
  owners                       = [data.azuread_client_config.current.object_id]
}


# Federated Identity Credential for GitHub Actions
resource "azuread_application_federated_identity_credential" "gha_release_env" {
  application_id = azuread_application.gh_actions.id
  display_name   = "github-environment-release"
  description    = "OIDC from GitHub Actions when using environment 'release'"
  issuer         = "https://token.actions.githubusercontent.com"
  audiences      = ["api://AzureADTokenExchange"]
  subject        = "repo:${local.gh_owner}/${local.gh_repo}:environment:release"
}

# Role Assignment to allow The App reg ACR Push
resource "azurerm_role_assignment" "acr_push" {
  scope                = azurerm_container_registry.acr.id
  role_definition_name = "AcrPush"
  principal_id         = azuread_service_principal.gh_actions.object_id
}


