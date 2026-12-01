import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Fetches 沪深300 / 中证500 PE via get_index_pe.",
  async test(t) {
    await t.send("今天沪深300和中证500的PE是多少？");
    t.succeeded();
    t.calledTool("get_index_pe");
  },
});
