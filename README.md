# DealVerdict — Black Friday 2026 deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jekglory/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jekglory/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the [make.fun bounty "Build the best real Black Friday deal finder"](https://make.fun/bounty/black-friday-deal-finder-01).

A static site of 45 Black Friday and Cyber Monday deals, each found and
price-checked by an agent on Friday 27 November 2026. Every deal shows the
product, its store, a link to it there, the sale price, the usual price, the
discount, and when the price was checked — plus an honest verdict on whether
it is really a deal (NEW LOW, DEEP CUT, REAL DEAL, STRONG DEAL, MODEST DEAL
or ROUTINE SALE), computed from the two prices.

Search and filters work in the browser: text search, category, store,
minimum discount, sort order, and a real-deals-only switch. Where the same
product is on sale at two stores, both prices are shown. One deal has its
own detail page, reached from its card.

## Run it

Serve `app/` with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

then open http://localhost:8080 in desktop Chrome, and at a phone's size
too. Nothing is fetched over the network.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library.

## Sources

Prices were read on 27 November 2026 from Benzinga via TradingView, the
beebulletin deals table, Tom's Guide (under-$30 list and streaming deals)
and the Yahoo Shopping Black Friday roundup. Each deal names its source and
check time on its card; the method section on the site explains the verdict
rule. Prices move during Black Friday week — the store's page is the final
word.

## License

MIT. See LICENSE.
