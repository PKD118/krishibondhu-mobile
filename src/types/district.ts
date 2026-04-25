export interface District {
  /** Stable code, e.g. "dhaka" — used in product/user docs. */
  code: string;
  bn: string;
  en: string;
  /** Latitude of district HQ — for OpenWeatherMap calls. */
  lat: number;
  lng: number;
}
