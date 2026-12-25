/** Opens Google Maps, in its app when there is one. */
export function mapsUrl(place: string): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: place })}`;
}
