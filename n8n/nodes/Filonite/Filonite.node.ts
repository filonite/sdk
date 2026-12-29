import type {
  IDataObject,
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from "n8n-workflow";
import {
  type Listing,
  type PriceComparison,
  criteriaOf,
  monitorCriteriaOf,
  simpleComparison,
  simpleListing,
} from "./data";
import { PROPERTIES } from "./fields";
import { getCategories, searchMonitors } from "./lists";
import { ROUTES, type RouteId } from "./routes";
import { type FiloniteRequest, callFilonite, idempotencyKey } from "./transport";

const PAGE_SIZE = 50;

interface SearchReply {
  listings: Listing[];
  nextCursor: string | null;
}

async function run(context: IExecuteFunctions, itemIndex: number): Promise<IDataObject[]> {
  const send = async <Reply extends object>(route: RouteId, request: FiloniteRequest = {}) => {
    const key = ROUTES[route].idempotency
      ? idempotencyKey(context, itemIndex, route, request)
      : undefined;
    return (await callFilonite<Reply>(context, route, request, { key, itemIndex })) as Reply;
  };
  const read = <Value>(name: string) => context.getNodeParameter(name, itemIndex) as Value;
  const monitorId = () =>
    context.getNodeParameter("monitorId", itemIndex, "", { extractValue: true }) as string;
  const requireId = (id: string, name: string) => {
    if (id.trim() !== "") return id.trim();
    throw new NodeOperationError(context.getNode(), `${name} is empty`, { itemIndex });
  };
  const listingQuery = () => ({
    categories: read<string[]>("categories"),
    ...criteriaOf(read<IDataObject>("filters")),
  });

  const operation = `${read<string>("resource")}.${read<string>("operation")}`;
  switch (operation) {
    case "listing.getAll": {
      const query = listingQuery();
      const simplify = read<boolean>("simplify");
      let left = read<boolean>("returnAll") ? Number.POSITIVE_INFINITY : read<number>("limit");
      let cursor: string | null = null;
      const found: IDataObject[] = [];
      do {
        const page: SearchReply = await send<SearchReply>("searchListings", {
          qs: { ...query, limit: Math.min(left, PAGE_SIZE), ...(cursor ? { cursor } : {}) },
        });
        found.push(...(simplify ? page.listings.map(simpleListing) : page.listings));
        left -= page.listings.length;
        cursor = page.nextCursor;
      } while (cursor !== null && left > 0);
      return found;
    }
    case "listing.get": {
      const id = requireId(read<string>("listingId"), "Listing ID");
      const { listing } = await send<{ listing: Listing }>("getListing", { id });
      return [read<boolean>("simplify") ? simpleListing(listing) : listing];
    }
    case "listing.comparePrices": {
      const { comparison } = await send<{ comparison: PriceComparison }>("comparePrices", {
        qs: listingQuery(),
      });
      return [read<boolean>("simplify") ? simpleComparison(comparison) : comparison];
    }
    case "monitor.create": {
      const { monitor } = await send<{ monitor: IDataObject }>("createMonitor", {
        body: {
          name: read<string>("name"),
          criteria: monitorCriteriaOf(read<string>("category"), read<IDataObject>("filters")),
        },
      });
      return [monitor];
    }
    case "monitor.getAll":
      return (await send<{ monitors: IDataObject[] }>("listMonitors")).monitors;
    case "monitor.pause":
    case "monitor.resume": {
      const { monitor } = await send<{ monitor: IDataObject }>("updateMonitor", {
        id: requireId(monitorId(), "Monitor"),
        body: { paused: operation === "monitor.pause" },
      });
      return [monitor];
    }
    case "monitor.delete":
      await send("deleteMonitor", { id: requireId(monitorId(), "Monitor") });
      return [{ deleted: true }];
    default:
      throw new NodeOperationError(context.getNode(), `Unknown operation: ${operation}`, {
        itemIndex,
      });
  }
}

export class Filonite implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Filonite",
    name: "filonite",
    icon: { light: "file:../../icons/filonite.svg", dark: "file:../../icons/filonite.dark.svg" },
    group: ["input"],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: "Search Leboncoin listings, compare asking prices and manage monitors",
    defaults: { name: "Filonite" },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "filoniteApi", required: true }],
    properties: PROPERTIES,
  };

  methods = {
    loadOptions: { getCategories },
    listSearch: { searchMonitors },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const output: INodeExecutionData[] = [];
    for (let item = 0; item < this.getInputData().length; item++) {
      try {
        const found = await run(this, item);
        output.push(...found.map((json) => ({ json, pairedItem: { item } })));
      } catch (error) {
        const failure =
          error instanceof NodeApiError
            ? error
            : new NodeOperationError(this.getNode(), error as Error, { itemIndex: item });
        if (!this.continueOnFail()) throw failure;
        output.push({ json: { error: failure.message }, pairedItem: { item } });
      }
    }
    return [output];
  }
}
