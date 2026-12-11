// 《緣路山旮旯》香港互動地圖模組 (Leaflet + ArcGIS World Street Map)

const HKMap = (() => {
  let map = null;
  let routeLayer = null;
  let moverMarker = null;
  let animTimer = null;
  const markers = {};

  function init() {
    if (map) {
      setTimeout(() => map.invalidateSize(), 120);
      return;
    }
    const el = document.getElementById("hk-map");
    if (!el || typeof L === "undefined") return;

    map = L.map("hk-map", {
      center: [22.315, 114.145],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false
    });

    // Keyless ArcGIS World Street Map (支援 HTTPS、GitHub Pages 及無 referrer iframe)
    L.tileLayer(
      "https://services.arcgisonline.com/arcgis/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri — 香港地圖",
        maxZoom: 17,
        minZoom: 10
      }
    ).addTo(map);

    renderBaseMarkers(false);
    setTimeout(() => map.invalidateSize(), 200);
  }

  function renderBaseMarkers(showHeroines) {
    if (!map) return;
    Object.values(markers).forEach((m) => map.removeLayer(m));

    Object.values(GAME_DATA.LOCATIONS).forEach((loc) => {
      if (loc.type === "girl" && !showHeroines) return;

      let html = "";
      if (loc.type === "home") {
        html = `<div class="hk-marker-badge hk-marker-home">🏠 ${loc.name}（家）</div>`;
      } else if (loc.type === "girl") {
        const g = GAME_DATA.HEROINES[loc.girlId];
        html = `<div class="hk-marker-badge hk-marker-girl"><img src="${g.img}" class="hk-marker-avatar" alt="${g.name}"><span>${loc.name}・${g.nick}</span></div>`;
      } else {
        html = `<div class="hk-marker-badge hk-marker-venue">📍 ${loc.name}</div>`;
      }

      const icon = L.divIcon({
        className: "",
        html,
        iconSize: [120, 28],
        iconAnchor: [60, 14]
      });

      const m = L.marker(loc.coords, { icon }).addTo(map);
      m.bindPopup(`<strong>${loc.name}</strong><br><span style="font-size:12px;">${loc.desc}</span>`);
      markers[loc.id] = m;
    });
  }

  function clearRoute() {
    if (animTimer) {
      clearInterval(animTimer);
      animTimer = null;
    }
    if (routeLayer && map) {
      map.removeLayer(routeLayer);
      routeLayer = null;
    }
    if (moverMarker && map) {
      map.removeLayer(moverMarker);
      moverMarker = null;
    }
  }

  // 在香港地圖上畫出出發點至目的地的動畫路線（如炮台山 -> 中環碼頭 -> 長洲）
  function animateRoute(fromId, toId, transportIcon, onComplete) {
    if (!map) {
      if (onComplete) onComplete();
      return;
    }
    clearRoute();

    const fromLoc = GAME_DATA.LOCATIONS[fromId];
    const toLoc = GAME_DATA.LOCATIONS[toId];
    if (!fromLoc || !toLoc) {
      if (onComplete) onComplete();
      return;
    }

    const waypoints = [fromLoc.coords];
    if (toId === "cheung_chau" || fromId === "cheung_chau") {
      waypoints.push(GAME_DATA.LOCATIONS.central_pier.coords);
    }
    waypoints.push(toLoc.coords);

    routeLayer = L.polyline(waypoints, {
      color: "#eb5e7d",
      weight: 4,
      dashArray: "8, 8",
      opacity: 0.92
    }).addTo(map);

    map.fitBounds(routeLayer.getBounds(), { padding: [36, 36], maxZoom: 13 });

    const moverIcon = L.divIcon({
      className: "",
      html: `<div style="font-size:22px;filter:drop-shadow(2px 2px 0 #241b35);">${transportIcon || "🚇"}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    moverMarker = L.marker(waypoints[0], { icon: moverIcon, zIndexOffset: 500 }).addTo(map);

    // 展開插值點令移動更流暢
    const steps = [];
    const perSeg = 14;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      for (let s = 0; s <= perSeg; s++) {
        const t = s / perSeg;
        steps.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }

    let idx = 0;
    animTimer = setInterval(() => {
      idx++;
      if (idx >= steps.length) {
        clearInterval(animTimer);
        animTimer = null;
        if (onComplete) onComplete();
        return;
      }
      if (moverMarker) moverMarker.setLatLng(steps[idx]);
    }, 55);
  }

  function focusAll() {
    if (!map) return;
    map.setView([22.315, 114.145], 11);
  }

  return {
    init,
    renderBaseMarkers,
    animateRoute,
    clearRoute,
    focusAll
  };
})();
