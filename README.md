# deno-google-trends

A Deno-native TypeScript library for interacting with the unofficial Google Trends API. It is lightweight, type-safe, and has zero external dependencies, making it suitable for Deno projects and Edge Functions.

This library is inspired by the functionality of existing Node.js (`google-trends-api`) and Python (`pytrends`) libraries but is a fresh implementation using Deno's native APIs.

## Installation

Import the module from `deno.land/x`:

```typescript
import { GoogleTrendsClient } from "https://deno.land/x/google_trends/mod.ts";
```
*(Note: The URL will be updated once the module is published)*

## Usage Example

Here is a simple example of how to instantiate the client and fetch interest over time data.

```typescript
import { GoogleTrendsClient } from "./mod.ts";

const client = new GoogleTrendsClient();

try {
  const keywords = ["Deno", "Node.js"];
  const interestOverTime = await client.getInterestOverTime(keywords);
  console.log(interestOverTime.timelineData);

  const interestByRegion = await client.getInterestByRegion(keywords);
  console.log(interestByRegion.geoMapData);
} catch (error) {
  console.error(error.message);
}
```

## API Reference

### `new GoogleTrendsClient()`

Creates a new client instance.

### `client.getInterestOverTime(keywords: string[]): Promise<InterestOverTimeData>`

Fetches the interest over time for a given set of keywords.

*   `keywords`: An array of strings representing the keywords to search for.

### `client.getInterestByRegion(keywords: string[]): Promise<InterestByRegionData>`

Fetches the interest by region for a given set of keywords.

*   `keywords`: An array of strings representing the keywords to search for.

## Disclaimer

This library uses an unofficial Google API. It may break at any time if Google decides to change its API. Use at your own risk.
