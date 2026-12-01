---
cron: "0 1 * * 1-5"
---

Call `get_index_pe` for 沪深300 and 中证500, then reply with today's valuation brief in the instructed format.

This run is the weekday morning briefing (cron is UTC; 01:00 UTC = 09:00 Asia/Shanghai). Use the tool's asOf date in the title, not today's calendar date if they differ.
