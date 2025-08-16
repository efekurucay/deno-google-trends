import {
  InterestOverTimeData,
  InterestByRegionData,
} from "./types.ts";

export class GoogleTrendsClient {
  private cookie: string | null = null;

  private async _fetchWithRetry(
    url: string,
    options: RequestInit,
    retries = 3,
    delay = 1000,
  ): Promise<Response> {
    for (let i = 0; i < retries; i++) {
      const res = await fetch(url, options);
      if (res.status === 429) {
        const wait = delay * Math.pow(2, i);
        console.warn(`[GoogleTrendsClient] Received HTTP 429 (Too Many Requests). Retrying in ${wait}ms...`);
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      return res;
    }
    throw new Error(`Request failed after ${retries} retries.`);
  }

  private async _getExploreWidgets(
    keywords: string[],
    time = "today 5-y",
    geo = "",
  ) {
    const url = new URL("https://trends.google.com/trends/api/explore");
    const payload = {
      comparisonItem: keywords.map((kw) => ({ keyword: kw, geo, time })),
      category: 0,
      property: "",
    };

    url.searchParams.set("req", JSON.stringify(payload));
    url.searchParams.set("hl", "en-US");

    const res = await this._fetchWithRetry(url.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
      },
    });

    if (!res.ok) {
      throw new Error(
        `Google Trends explore request failed with status ${res.status}`,
      );
    }

    const setCookieHeader = res.headers.get("set-cookie");
    if (setCookieHeader) {
      const nidCookie = setCookieHeader.split(";").find((c) => c.trim().startsWith("NID="));
      if (nidCookie) {
        this.cookie = nidCookie;
      }
    }

    const body = await res.text();
    if (!body) {
        throw new Error("Explore API returned an empty body.");
    }
    const data = JSON.parse(body.slice(5));

    return data.widgets;
  }

  public async getInterestOverTime(
    keywords: string[],
  ): Promise<InterestOverTimeData> {
    const widgets = await this._getExploreWidgets(keywords);

    const timeseriesWidget = widgets.find((w: any) => w.id === "TIMESERIES");
    if (!timeseriesWidget) {
      throw new Error(
        "Could not find the 'TIMESERIES' widget in the explore response.",
      );
    }

    const token = timeseriesWidget.token;
    const widgetReq = timeseriesWidget.request;

    const widgetUrl = new URL(
      "https://trends.google.com/trends/api/widgetdata/multiline",
    );
    widgetUrl.searchParams.set("req", JSON.stringify(widgetReq));
    widgetUrl.searchParams.set("token", token);
    widgetUrl.searchParams.set("hl", "en-US");

    const headers: HeadersInit = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
    };

    if (this.cookie) {
      headers["cookie"] = this.cookie;
    }

    const widgetRes = await this._fetchWithRetry(widgetUrl.toString(), { headers });

    if (!widgetRes.ok) {
      throw new Error(
        `Google Trends widget request failed with status ${widgetRes.status}`,
      );
    }

    const widgetBody = await widgetRes.text();
    if (!widgetBody) {
        throw new Error("Widget API returned an empty body.");
    }
    const widgetData = JSON.parse(widgetBody.slice(5));

    return widgetData.default as InterestOverTimeData;
  }

  public async getInterestByRegion(
    keywords: string[],
  ): Promise<InterestByRegionData> {
    const widgets = await this._getExploreWidgets(keywords);

    const geoMapWidget = widgets.find((w: any) => w.id === "GEO_MAP");
    if (!geoMapWidget) {
      throw new Error(
        "Could not find the 'GEO_MAP' widget in the explore response.",
      );
    }

    const token = geoMapWidget.token;
    const widgetReq = geoMapWidget.request;

    const widgetUrl = new URL(
      "https://trends.google.com/trends/api/widgetdata/comparedgeo",
    );
    widgetUrl.searchParams.set("req", JSON.stringify(widgetReq));
    widgetUrl.searchParams.set("token", token);
    widgetUrl.searchParams.set("hl", "en-US");

    const headers: HeadersInit = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
    };

    if (this.cookie) {
      headers["cookie"] = this.cookie;
    }

    const widgetRes = await this._fetchWithRetry(widgetUrl.toString(), { headers });

    if (!widgetRes.ok) {
      throw new Error(
        `Google Trends widget request failed with status ${widgetRes.status}`,
      );
    }

    const widgetBody = await widgetRes.text();
    if (!widgetBody) {
        throw new Error("Widget API returned an empty body.");
    }
    const widgetData = JSON.parse(widgetBody.slice(5));

    return widgetData.default as InterestByRegionData;
  }
}
