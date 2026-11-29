if (typeof mapboxgl !== "undefined" && typeof mapToken !== "undefined" && listing?.geometry?.coordinates?.length === 2) {
  mapboxgl.accessToken = mapToken;
  const coordinates = listing.geometry.coordinates;
  const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    zoom: 10,
    center: coordinates,
  });

  new mapboxgl.Marker({ color: "#fe424d" })
    .setLngLat(coordinates)
    .setPopup(new mapboxgl.Popup({ offset: 25 }).setText(`${listing.title} · Exact location shared after booking`))
    .addTo(map);
}
