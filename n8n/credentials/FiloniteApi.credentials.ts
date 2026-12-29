import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from "n8n-workflow";

export class FiloniteApi implements ICredentialType {
  name = "filoniteApi";

  displayName = "Filonite API";

  icon = {
    light: "file:../icons/filonite.svg",
    dark: "file:../icons/filonite.dark.svg",
  } as const;

  documentationUrl = "https://filonite.fr/docs";

  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      name: "apiKey",
      type: "string",
      typeOptions: { password: true },
      default: "",
      required: true,
      description:
        "Create it in your Filonite account. Creating, pausing, resuming and deleting monitors requires a key with write permission.",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: { headers: { Authorization: "=Bearer {{$credentials.apiKey}}" } },
  };

  test: ICredentialTestRequest = {
    request: { baseURL: "https://data.filonite.fr/v1", url: "/me", method: "GET" },
  };
}
