import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Rectangle, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getTemperatureColor, getHeatRisk, THERMAL_PALETTES } from './heatConstants';

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const createStationIcon = (riskColor) => {
  return L.divIcon({
    className: 'custom-station-icon',
    html: `<div style="background-color: ${riskColor}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #ffffff; box-shadow: 0 0 10px ${riskColor};"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

const createAssetIcon = (badgeColor, type) => {
  const emoji = type === 'bus_stop' ? '🚏' : type === 'playground' ? '🛝' : type === 'hospital' ? '🏥' : type === 'school' ? '🏫' : '🏛️';
  return L.divIcon({
    className: 'custom-asset-icon',
    html: `<div style="background: rgba(17, 24, 39, 0.92); border: 2px solid ${badgeColor}; border-radius: 8px; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.6);">${emoji}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  });
};

const createWaypointIcon = (color, label) => {
  return L.divIcon({
    className: 'custom-waypoint-icon',
    html: `<div style="background: ${color}; color: #ffffff; font-weight: 800; font-size: 10px; border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff; box-shadow: 0 0 10px ${color};">${label}</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
};

const createPedestrianIcon = () => {
  return L.divIcon({
    className: 'custom-pedestrian-icon',
    html: `<div style="background: #38bdf8; width: 18px; height: 18px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 16px #38bdf8; display: flex; align-items: center; justify-content: center; font-size: 10px;">🚶</div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
};

export default function HeatMap({
  heatmapData,
  selectedRouteData,
  activeRouteKey = 'coolest',
  assetsData,
  digitalTwinResult,
  showGrid = true,
  showStations = true,
  showAssets = true,
  simPedestrianPos = null,
  mapMode = 'dark', // 'dark', 'satellite', 'infrared'
  infraredPalette = 'ironbow',
  infraredOpacity = 0.65
}) {
  const [mapCenter, setMapCenter] = useState([39.7684, -86.1580]); // Indianapolis Center
  const [mapZoom, setMapZoom] = useState(13);

  // Auto-fit bounds if route selected
  useEffect(() => {
    if (selectedRouteData && selectedRouteData.routes && selectedRouteData.routes[activeRouteKey]) {
      const coords = selectedRouteData.routes[activeRouteKey].coordinates;
      if (coords && coords.length > 0) {
        setMapCenter(coords[Math.floor(coords.length / 2)]);
      }
    }
  }, [selectedRouteData, activeRouteKey]);

  // Tile layer URL based on mode
  const getBaseTileUrl = () => {
    if (mapMode === 'satellite') {
      return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    }
    if (mapMode === 'street') {
      return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    }
    // Default dark
    return "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '640px', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ width: '100%', height: '100%', minHeight: '640px' }}
        attributionControl={false}
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />

        {/* Base Tile Layer */}
        <TileLayer
          url={getBaseTileUrl()}
          maxZoom={19}
        />

        {/* 1. Thermal Grid Cells Layer (Normal or Infrared Mode) */}
        {showGrid && heatmapData && heatmapData.grid_cells && (
          heatmapData.grid_cells.map((cell, idx) => {
            const risk = getHeatRisk(cell.temperature);
            const fillColor = mapMode === 'infrared'
              ? getTemperatureColor(cell.temperature, infraredPalette)
              : risk.color;
            const fillOpacity = mapMode === 'infrared' ? infraredOpacity : 0.42;

            return (
              <Rectangle
                key={`cell-${idx}`}
                bounds={cell.bounds}
                pathOptions={{
                  fillColor: fillColor,
                  fillOpacity: fillOpacity,
                  weight: mapMode === 'infrared' ? 0.3 : 0.5,
                  color: mapMode === 'infrared' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)'
                }}
              >
                <Popup>
                  <div style={{ padding: '0.25rem', minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <strong style={{ fontSize: '0.88rem', color: '#f3f4f6' }}>Thermal Matrix Node</strong>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: risk.color }}>{risk.emoji} {risk.label}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af', lineHeight: 1.6 }}>
                      <div>🌡️ Ambient Heat: <strong style={{ color: '#ffffff' }}>{cell.temperature}°C ({cell.temperature_f}°F)</strong></div>
                      <div>🔥 Surface Heat: <strong style={{ color: '#fb923c' }}>{cell.surface_temp}°C</strong></div>
                      <div>💧 Heat Index: <strong style={{ color: '#38bdf8' }}>{cell.heat_index}°C</strong></div>
                    </div>
                  </div>
                </Popup>
              </Rectangle>
            );
          })
        )}

        {/* 2. FortyGuard Sensor Station Pins */}
        {showStations && heatmapData && heatmapData.stations && (
          heatmapData.stations.map((st) => {
            const risk = getHeatRisk(st.temperature);
            return (
              <Marker
                key={st.id}
                position={[st.lat, st.lng]}
                icon={createStationIcon(risk.color)}
              >
                <Popup>
                  <div style={{ padding: '0.25rem', minWidth: '220px' }}>
                    <div style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
                      FortyGuard Sensor • {st.id}
                    </div>
                    <h4 style={{ fontSize: '0.92rem', fontWeight: 700, margin: '0.2rem 0 0.4rem 0', color: '#ffffff' }}>
                      {st.name}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af', lineHeight: 1.6 }}>
                      <div>🌡️ Ambient Temp: <strong style={{ color: '#ffffff' }}>{st.temperature}°C ({st.temperature_f}°F)</strong></div>
                      <div>🔥 Road Surface: <strong style={{ color: '#fb923c' }}>{st.surface_temp}°C</strong></div>
                      <div>🌳 Canopy Coverage: <strong>{st.canopy_pct}%</strong></div>
                      <div>📐 Sky View Factor (SVF): <strong>{st.svf}</strong></div>
                      <div>🧱 Land Cover: <em>{st.land_cover}</em></div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })
        )}

        {/* 3. Public Asset Markers */}
        {showAssets && assetsData && assetsData.assets && (
          assetsData.assets.map((asset) => (
            <Marker
              key={asset.id}
              position={[asset.lat, asset.lng]}
              icon={createAssetIcon(asset.urgency_color, asset.type)}
            >
              <Popup>
                <div style={{ padding: '0.25rem', minWidth: '230px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.68rem', color: asset.urgency_color, fontWeight: 700 }}>
                      Rank #{asset.rank} • {asset.badge}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f3f4f6' }}>
                      Score: {asset.priority_score}/100
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff', margin: '0.2rem 0' }}>
                    {asset.name}
                  </h4>
                  <p style={{ fontSize: '0.74rem', color: '#9ca3af', marginBottom: '0.4rem' }}>
                    {asset.description}
                  </p>
                  <div style={{ background: 'rgba(31, 41, 55, 0.7)', padding: '0.35rem', borderRadius: '6px', fontSize: '0.74rem', color: '#d1d5db', marginBottom: '0.35rem' }}>
                    <div>🌡️ Temp: <strong>{asset.temperature_c}°C</strong> | Shade: <strong>{asset.current_shade_pct}%</strong></div>
                    <div>⏱️ Dwell Time: <strong>{asset.exposure_duration_mins} mins</strong></div>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#38bdf8' }}>
                    <strong>Action:</strong> {asset.target_intervention}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))
        )}

        {/* 4. Active Routes Rendering */}
        {selectedRouteData && selectedRouteData.routes && (
          <>
            {/* Non-active routes rendered faintly */}
            {Object.keys(selectedRouteData.routes).map(rKey => {
              if (rKey === activeRouteKey) return null;
              const r = selectedRouteData.routes[rKey];
              if (!r || !r.coordinates) return null;
              return (
                <Polyline
                  key={`route-${rKey}`}
                  positions={r.coordinates}
                  pathOptions={{
                    color: r.color || '#6b7280',
                    weight: 4,
                    opacity: 0.35,
                    dashArray: '6, 6'
                  }}
                />
              );
            })}

            {/* Active route boldly highlighted */}
            {selectedRouteData.routes[activeRouteKey] && selectedRouteData.routes[activeRouteKey].coordinates && (
              <>
                <Polyline
                  positions={selectedRouteData.routes[activeRouteKey].coordinates}
                  pathOptions={{
                    color: selectedRouteData.routes[activeRouteKey].color || '#10b981',
                    weight: 7,
                    opacity: 0.95
                  }}
                />

                {/* Start & End Waypoint Markers */}
                {selectedRouteData.routes[activeRouteKey].coordinates.length > 0 && (
                  <>
                    <Marker
                      position={selectedRouteData.routes[activeRouteKey].coordinates[0]}
                      icon={createWaypointIcon('#3b82f6', 'A')}
                    >
                      <Popup><strong>Origin:</strong> {selectedRouteData.origin?.name || 'Origin'}</Popup>
                    </Marker>
                    <Marker
                      position={selectedRouteData.routes[activeRouteKey].coordinates[selectedRouteData.routes[activeRouteKey].coordinates.length - 1]}
                      icon={createWaypointIcon('#10b981', 'B')}
                    >
                      <Popup><strong>Destination:</strong> {selectedRouteData.destination?.name || 'Destination'}</Popup>
                    </Marker>
                  </>
                )}
              </>
            )}
          </>
        )}

        {/* 5. Pedestrian Simulation Transit Marker */}
        {simPedestrianPos && (
          <Marker position={simPedestrianPos} icon={createPedestrianIcon()}>
            <Popup>
              <strong>🚶 Pedestrian Active Transit</strong>
            </Popup>
          </Marker>
        )}

        {/* 6. Digital Twin Simulation Intervention Zone */}
        {digitalTwinResult && digitalTwinResult.target_location && (
          <Circle
            center={[digitalTwinResult.target_location.lat, digitalTwinResult.target_location.lng]}
            radius={350}
            pathOptions={{
              fillColor: '#10b981',
              fillOpacity: 0.35,
              color: '#34d399',
              weight: 2,
              dashArray: '4, 4'
            }}
          >
            <Popup>
              <div style={{ padding: '0.2rem' }}>
                <strong style={{ color: '#34d399', fontSize: '0.85rem' }}>🌱 Digital Twin Cool Zone</strong>
                <p style={{ fontSize: '0.75rem', color: '#d1d5db', marginTop: '0.2rem' }}>
                  {digitalTwinResult.impact_metrics?.verdict}
                </p>
              </div>
            </Popup>
          </Circle>
        )}
      </MapContainer>

      {/* Floating Map Legend */}
      <div className="glass-panel" style={{
        position: 'absolute',
        bottom: '16px',
        right: '16px',
        zIndex: 999,
        padding: '0.75rem 1rem',
        maxWidth: '320px',
        fontSize: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <strong style={{ color: '#f3f4f6', fontSize: '0.8rem' }}>
            {mapMode === 'infrared' ? `FLIR ${THERMAL_PALETTES[infraredPalette]?.name || 'Infrared'}` : 'Thermal Risk Scale'}
          </strong>
          <span style={{ color: '#9ca3af', fontSize: '0.7rem' }}>FortyGuard Grid</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
            <span>Low (&lt;32°C)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#facc15' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#eab308' }}></span>
            <span>Moderate (32-36°C)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fb923c' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f97316' }}></span>
            <span>High (36-40°C)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f87171' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span>
            <span>Extreme (&gt;40°C)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
