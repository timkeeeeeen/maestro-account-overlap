# Maestro Account Overlap

[Compare a sales list with customer exclusions](https://timkeeeeeen.github.io/maestro-account-overlap/)

Sales sends you a target list. Marketing has a customer list. Before you build a prospecting audience, check which companies are on both lists.

Copy just the domain column from each list into the two boxes. Omit headers, URLs, and email addresses. Choose **Compare lists**. You can try the example first.

| Sales list | Exclusions | Decision |
| --- | --- | --- |
| www.north.example | North.example | Exclude |
| shop.west.example | west.example | Review |
| south.example | uk.south.example | Review |
| east.example | north.example | Unmatched |

The review CSV includes the first sales line for each distinct domain, the decision, and one example exclusion if available. The screen shows the first 100 results. Download the CSV to see the rest. Review it before using it to change a campaign.

## What to check with sales

The tool compares domains by label. It ignores case, a trailing dot, and one leading www when at least two labels remain. It flags parent and child domains in either direction. An organization may use multiple unrelated domains. Two different subdomains can belong to the same business or to different customers of the same platform. Ask the list owner to resolve those cases.

Record who supplied each exclusion and when they last reviewed it. The [LinkedIn account-based marketing guide](https://maestrogtm.com/linkedin-account-based-marketing/) explains how to agree on target accounts and check the audience settings before launch.

## Running locally

The hosted page runs the comparison in your browser with no application storage or network calls during comparison. Use only data you are authorized to process. Browser extensions and clipboard history may retain data. Clear both lists after use and protect downloaded CSVs.

For a local session, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs` from this directory and open http://127.0.0.1:8080/. The tool takes up to 25,000 nonempty rows and two million characters per list. Only ASCII domains with an alphabetic ending are supported. It skips blank lines and stops at the first invalid entry. It does no DNS or ownership checks.

Run `node --test test.mjs` with Node.js 22 or newer. No package installation is required. The source is MIT licensed.

[Discuss a matching rule](https://github.com/timkeeeeeen/maestro-account-overlap/discussions) using fictional examples only.
