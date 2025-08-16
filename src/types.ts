// src/types.ts
export interface InterestPoint {
  time: string; // Unix timestamp
  formattedTime: string; // e.g., "Jan 1, 2022"
  value: number[]; // Search interest value, often in an array
  hasData?: boolean;
}

export interface InterestOverTimeData {
  timelineData: InterestPoint[];
  averages: number[];
}

export interface GeoMapData {
    geoCode: string;
    geoName: string;
    value: number[];
    maxValueIndex: number;
}

export interface InterestByRegionData {
    geoMapData: GeoMapData[];
}
