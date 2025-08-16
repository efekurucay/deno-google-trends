import { GoogleTrendsClient } from "./mod.ts";

async function main() {
  const client = new GoogleTrendsClient();

  try {
    // Interest over time
    console.log("Fetching interest over time for: Deno, Node.js");
    const interestOverTime = await client.getInterestOverTime([
      "Deno",
      "Node.js",
    ]);
    console.log("Interest over time (first 5 entries):", interestOverTime.timelineData.slice(0, 5));

    // Interest by region
    console.log("\nFetching interest by region for: Deno, Node.js");
    const interestByRegion = await client.getInterestByRegion([
      "Deno",
      "Node.js",
    ]);
    console.log("Interest by region (first 5 entries):", interestByRegion.geoMapData.slice(0, 5));

  } catch (error) {
    console.error("An error occurred:", error);
  }
}

main();
