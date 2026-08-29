/**
 * Heat and thermal color constants, palettes, and utility functions for HeatPath AI.
 */

export const THERMAL_PALETTES = {
  ironbow: {
    name: 'FLIR Ironbow',
    colors: ['#00002a', '#1a0046', '#4b0082', '#8b0000', '#cd3700', '#ff6500', '#ffaa00', '#ffff00', '#ffffff'],
    description: 'High-contrast industrial FLIR palette highlighting extreme surface temperature gradients.'
  },
  inferno: {
    name: 'FLIR Inferno',
    colors: ['#000004', '#1b0c41', '#4a0c6b', '#781c6d', '#a52c60', '#cf4446', '#ed6925', '#fb9b06', '#f7d03c', '#fcffa4'],
    description: 'Perceptually uniform thermal gradient from black through purple/orange to bright yellow.'
  },
  turbo: {
    name: 'Turbo Thermal',
    colors: ['#30123b', '#4662d7', '#36aaf9', '#1ae4b6', '#72fe5e', '#c8ef34', '#faba39', '#f66b19', '#ca2a04', '#7a0403'],
    description: 'Rainbow-derived modern smooth colormap with improved luminance balance.'
  },
  classic: {
    name: 'Classic FLIR',
    colors: ['#0000ff', '#00ccff', '#00ff00', '#ffff00', '#ff8800', '#ff0000', '#cc0000'],
    description: 'Standard temperature spectrum from deep blue cool zones to intense red hot spots.'
  }
};

export const HEAT_RISK_THRESHOLDS = {
  low: { maxTemp: 32.0, color: '#10b981', label: 'Low Risk', badge: 'Comfortable', emoji: '🟢' },
  moderate: { maxTemp: 36.0, color: '#eab308', label: 'Moderate Caution', badge: 'Caution', emoji: '🟡' },
  high: { maxTemp: 40.0, color: '#f97316', label: 'High Heat Risk', badge: 'Extreme Caution', emoji: '🟠' },
  extreme: { maxTemp: Infinity, color: '#ef4444', label: 'Extreme Danger', badge: 'Danger', emoji: '🔴' }
};

export function getHeatRisk(tempC) {
  if (tempC < 32.0) return HEAT_RISK_THRESHOLDS.low;
  if (tempC < 36.0) return HEAT_RISK_THRESHOLDS.moderate;
  if (tempC < 40.0) return HEAT_RISK_THRESHOLDS.high;
  return HEAT_RISK_THRESHOLDS.extreme;
}

export function getTemperatureColor(tempC, paletteKey = 'ironbow') {
  const minTemp = 20.0;
  const maxTemp = 45.0;
  const t = Math.max(0, Math.min(1, (tempC - minTemp) / (maxTemp - minTemp)));

  const palette = THERMAL_PALETTES[paletteKey] || THERMAL_PALETTES.ironbow;
  const colors = palette.colors;
  const index = Math.min(colors.length - 1, Math.floor(t * (colors.length - 1)));
  return colors[index];
}

export function formatTemp(tempC, unit = 'C') {
  if (tempC === undefined || tempC === null) return '--';
  if (unit === 'F') {
    const tempF = (tempC * 9 / 5) + 32;
    return `${tempF.toFixed(1)}°F`;
  }
  return `${tempC.toFixed(1)}°C`;
}
