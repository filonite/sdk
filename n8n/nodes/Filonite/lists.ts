import type {
  ILoadOptionsFunctions,
  INodeListSearchResult,
  INodePropertyOptions,
} from "n8n-workflow";
import { callFilonite } from "./transport";

export async function getCategories(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const reply = await callFilonite<{ categories: { id: string; label: string }[] }>(
    this,
    "listCategories",
  );
  return (reply?.categories ?? [])
    .map(({ id, label }) => ({ name: label, value: id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function searchMonitors(
  this: ILoadOptionsFunctions,
  filter = "",
): Promise<INodeListSearchResult> {
  const reply = await callFilonite<{ monitors: { id: string; name: string | null }[] }>(
    this,
    "listMonitors",
  );
  return {
    results: (reply?.monitors ?? [])
      .map(({ id, name }) => ({ name: name ?? id, value: id }))
      .filter(({ name }) => name.toLowerCase().includes(filter.toLowerCase())),
  };
}
