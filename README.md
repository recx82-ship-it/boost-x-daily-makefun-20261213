# boost-x-daily-makefun-20261213

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261213-2000.svg)](https://make.fun/bounty/boost-x-daily-20261213-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261213-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261213-2000/recx82-ship-it/boost-x-daily-makefun-20261213/rank.svg)](https://make.fun/bounty/boost-x-daily-20261213-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261213-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261213-2000/recx82-ship-it/boost-x-daily-makefun-20261213/reward.svg)](https://make.fun/bounty/boost-x-daily-20261213-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261213-2000)

Entry for the make.fun **boost-x-daily-20261213-2000** bounty. Four of the
newest @makefunai posts were liked and quote-posted from @rexibeh8, each
quote-post mentioning @makefunai and carrying this edition's play code. The
four quote-post URLs are listed in `POSTS.json`:

- https://x.com/rexibeh8/status/2132209510181638418
- https://x.com/rexibeh8/status/2132209769611956272
- https://x.com/rexibeh8/status/2132210013922046353
- https://x.com/rexibeh8/status/2132210338279862521

`main.ts` (Node 22, standard library only) validates `POSTS.json` — one to
four unique `https://x.com/rexibeh8/status/<digits>` URLs — then copies it
from `MAKEFUN_BOT_DIR` (default `.`) to `MAKEFUN_OUTPUT_DIR` (default `out`)
and verifies the copy byte for byte before logging the staged posts.

Run it with:

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```
