import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

const INDEXES = {
  "沪深300": "SH000300",
  "中证500": "SH000905",
} as const;

type IndexName = keyof typeof INDEXES;

type DanjuanItem = {
  index_code: string;
  name: string;
  pe: number;
  pb: number;
  pe_percentile: number;
  pb_percentile: number;
  roe: number;
  yeild: number;
  eva_type: string;
  date: string;
  peg?: number;
};

type IndexPeRow = {
  name: IndexName;
  code: string;
  pe: number;
  pePercentile: number;
  pb: number;
  pbPercentile: number;
  roe: number;
  dividendYield: number;
  peg: number | null;
  valuation: string;
  asOf: string;
};

const DANJUAN_URL = "https://danjuanfunds.com/djapi/index_eva/dj";

async function fetchIndexEva(): Promise<DanjuanItem[]> {
  const res = await fetch(DANJUAN_URL, {
    headers: {
      Accept: "application/json",
      "User-Agent": "csi-pe-daily/1.0",
      Referer: "https://danjuanfunds.com/",
    },
  });
  if (!res.ok) {
    throw new Error(`danjuan HTTP ${res.status}`);
  }
  const body = (await res.json()) as {
    data?: { items?: DanjuanItem[] };
  };
  const items = body.data?.items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("danjuan returned no index valuation items");
  }
  return items;
}

function pick(
  items: DanjuanItem[],
  name: IndexName,
  code: string,
): IndexPeRow {
  const hit = items.find((it) => it.index_code === code || it.name === name);
  if (!hit) {
    throw new Error(`missing valuation for ${name} (${code})`);
  }
  return {
    name,
    code,
    pe: hit.pe,
    pePercentile: hit.pe_percentile,
    pb: hit.pb,
    pbPercentile: hit.pb_percentile,
    roe: hit.roe,
    dividendYield: hit.yeild,
    peg: hit.peg ?? null,
    valuation: hit.eva_type,
    asOf: hit.date,
  };
}

export default defineTool({
  description:
    "Fetch the latest PE (and related valuation) for 沪深300 and/or 中证500 from Danjuan index EVA data (TTM-style).",
  effect: "read",
  inputSchema: z.object({
    indexes: z
      .array(z.enum(["沪深300", "中证500"]))
      .min(1)
      .default(["沪深300", "中证500"])
      .describe("Which indexes to include. Defaults to both."),
  }),
  async execute({ indexes }): Promise<{
    source: string;
    fetchedAt: string;
    indexes: IndexPeRow[];
  }> {
    const items = await fetchIndexEva();
    const wanted = (indexes ?? ["沪深300", "中证500"]) as IndexName[];
    return {
      source: DANJUAN_URL,
      fetchedAt: new Date().toISOString(),
      indexes: wanted.map((name) => pick(items, name, INDEXES[name])),
    };
  },
});
