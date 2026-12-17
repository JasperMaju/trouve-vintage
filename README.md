# Trouvé Vintage

A storefront for my sister’s vintage collection in Los Angeles. Shoppers can search the collection, inspect a piece and save it to their bag. She manages listings and inventory in Shopify.

[Visit the store](https://trouvevintage.co) · [Activity diagram](docs/activity.jpg) · [Use case diagram](docs/use-cases.jpg) · [CRC cards](docs/crc-cards.pdf) · [Class diagram](docs/class-diagram.jpg) · [Test cases](docs/test-cases.pdf)

## Run locally

Use Node.js 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by the development server. Without Shopify credentials, development mode shows one preview item. For the class demo with two available items and an archived piece, run `pnpm build` followed by `pnpm demo`. Open the local address printed in the terminal.

## How it works

React and TypeScript render the storefront. The server reads the catalog through Shopify’s Storefront GraphQL API. An `archive` tag moves a piece to the archive. The bag checks availability again before creating a Shopify cart. When checkout is closed, shoppers can send an inquiry about their bag.

The pages and checkout route are in `app/`, shared interface components are in `components/`, and the Shopify integration is in `lib/shopify.ts`. To connect a store, configure `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` in the server environment.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```
