import type {
  IDataObject,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  IPollFunctions,
} from "n8n-workflow";
import { NodeConnectionTypes, NodeOperationError } from "n8n-workflow";
import { type FiloniteEvent, simpleEvent } from "./data";
import { searchMonitors } from "./lists";
import { callFilonite } from "./transport";

const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const MARGIN_MS = 10 * 60_000;

interface EventsReply {
  events: FiloniteEvent[];
  nextCursor: string | null;
  hasMore: boolean;
}

interface Progress {
  monitorId?: string;
  since?: string;
  cursor?: string | null;
  lastRead?: string;
}

export class FiloniteTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Filonite Trigger",
    name: "filoniteTrigger",
    icon: { light: "file:../../icons/filonite.svg", dark: "file:../../icons/filonite.dark.svg" },
    group: ["trigger"],
    version: 1,
    subtitle: "New listing",
    description: "Starts the workflow when a Filonite monitor finds new listings",
    defaults: { name: "Filonite Trigger" },
    polling: true,
    inputs: [],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "filoniteApi", required: true }],
    properties: [
      {
        displayName: "Monitor",
        name: "monitorId",
        type: "resourceLocator",
        default: { mode: "list", value: "" },
        required: true,
        description: "The monitor to follow. Reading what it finds is free.",
        modes: [
          {
            displayName: "From List",
            name: "list",
            type: "list",
            typeOptions: { searchListMethod: "searchMonitors", searchable: true },
          },
          {
            displayName: "By ID",
            name: "id",
            type: "string",
            placeholder: "e.g. 0197f2a1-7c42-7d15-9e0b-3a6d8f41c2e7",
          },
        ],
      },
      {
        displayName: "Simplify",
        name: "simplify",
        type: "boolean",
        default: true,
        description:
          "Whether to return a simplified version of the response instead of the raw data. Simplified prices are in euros, raw prices are in cents.",
      },
    ],
  };

  methods = { listSearch: { searchMonitors } };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    const monitorId = String(this.getNodeParameter("monitorId", "", { extractValue: true })).trim();
    if (monitorId === "") {
      throw new NodeOperationError(this.getNode(), "Choose a monitor");
    }
    const output = (events: FiloniteEvent[]) => {
      const simplify = this.getNodeParameter("simplify", true) as boolean;
      return [this.helpers.returnJsonArray(simplify ? events.map(simpleEvent) : events)];
    };
    const read = (qs: IDataObject) =>
      callFilonite<EventsReply>(
        this,
        "listMonitorEvents",
        { id: monitorId, qs },
        { accept: "CURSOR_EXPIRED" },
      );

    if (this.getMode() === "manual") {
      const sample = await read({ limit: 1 });
      if (sample?.events.length) return output(sample.events);
      throw new NodeOperationError(this.getNode(), "This monitor has not found any listing yet", {
        description: "Wait for its first listing, or widen its filters.",
      });
    }

    const progress = this.getWorkflowStaticData("node") as Progress;
    const startedAt = new Date().toISOString();
    if (progress.monitorId !== monitorId) {
      progress.monitorId = monitorId;
      progress.since = startedAt;
      progress.cursor = null;
      progress.lastRead = startedAt;
    }

    let { cursor, since } = progress;
    const events: FiloniteEvent[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const reply = await read({ limit: PAGE_SIZE, ...(cursor ? { cursor } : { since }) });
      if (reply === null) {
        since = new Date(Date.parse(progress.lastRead ?? startedAt) - MARGIN_MS).toISOString();
        cursor = null;
        continue;
      }
      events.push(...reply.events);
      cursor = reply.nextCursor;
      if (!reply.hasMore) break;
    }
    progress.since = since;
    progress.cursor = cursor;
    progress.lastRead = startedAt;
    return events.length > 0 ? output(events) : null;
  }
}
