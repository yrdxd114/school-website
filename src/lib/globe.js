// Globe en pointillés : projection orthographique dessinée en SVG.
import continents from '../data/continents.json';

const RAD = Math.PI / 180;
const RADIUS = 290;
const CENTER = 300;

/** Le point (x, y) est-il dans le polygone ? (lancer de rayon) */
function inside(x, y, polygon) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) result = !result;
  }
  return result;
}

/** Grille régulière de points sur les terres émergées. */
function landDots() {
  const dots = [];
  const step = 2.3;
  for (let lat = -56; lat <= 82; lat += step) {
    const spacing = step / Math.max(0.22, Math.cos(lat * RAD));
    for (let lon = -180; lon < 180; lon += spacing) {
      if (continents.some((polygon) => inside(lon, lat, polygon))) dots.push([lon * RAD, Math.cos(lat * RAD), Math.sin(lat * RAD)]);
    }
  }
  return dots;
}

const toVector = (lon, lat) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const fixed = (n) => n.toFixed(1);

export function createGlobe(svg, destinations) {
  const dots = landDots();
  const home = destinations[0];
  const homeVector = toVector(home.lon, home.lat);

  /** `position` va de 0 à n-1 ; une valeur décimale place la vue entre deux destinations. */
  return function draw(position) {
    const from = Math.floor(position);
    const to = Math.min(destinations.length - 1, from + 1);
    const t = position - from;
    const eased = t * t * (3 - 2 * t);
    const mix = (axis) => (destinations[from].vue[axis] + (destinations[to].vue[axis] - destinations[from].vue[axis]) * eased) * RAD;
    const lon0 = mix(0);
    const sin0 = Math.sin(mix(1));
    const cos0 = Math.cos(mix(1));
    const active = Math.round(position);

    const project = (lon, cosLat, sinLat, height = 1) => {
      const delta = lon - lon0;
      const k = RADIUS * height;
      return [
        CENTER + k * cosLat * Math.sin(delta),
        CENTER - k * (cos0 * sinLat - sin0 * cosLat * Math.cos(delta)),
        sin0 * sinLat + cos0 * cosLat * Math.cos(delta),
      ];
    };
    const projectPlace = ({ lon, lat }) => project(lon * RAD, Math.cos(lat * RAD), Math.sin(lat * RAD));

    let near = '';
    let far = '';
    for (const dot of dots) {
      const [x, y, z] = project(...dot);
      if (z > 0.42) near += `M${fixed(x)} ${fixed(y)}h0`;
      else if (z > 0) far += `M${fixed(x)} ${fixed(y)}h0`;
    }
    let markup = `<path d="${far}" fill="none" stroke="#9DB3E0" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="${near}" fill="none" stroke="#FBFAF7" stroke-opacity=".9" stroke-width="3.6" stroke-linecap="round"/>`;

    destinations.forEach((place, i) => {
      const progress = place.arc ? clamp((position - (i - 1)) * 1.35, 0, 1) : 0;
      if (progress <= 0) return;
      const on = i === active;
      markup += `<path d="${arcPath(place, progress, project)}" fill="none" stroke="${on ? '#FF6B5B' : '#FFD9D4'}" stroke-opacity="${on ? 1 : 0.4}" stroke-width="${on ? 3.6 : 2}" stroke-linecap="round"/>`;
    });

    destinations.forEach((place, i) => {
      const [x, y, z] = projectPlace(place);
      if (!place.arc || z <= 0) return;
      const on = i === active;
      markup += `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${on ? 8 : 5}" fill="${on ? '#FF6B5B' : '#FFD9D4'}" stroke="#FFFFFF" stroke-width="2"/>`;
    });

    const [hx, hy, hz] = projectPlace(home);
    if (hz > 0) {
      markup += `<circle class="globe__pulse" cx="${fixed(hx)}" cy="${fixed(hy)}" r="8" fill="none" stroke="#FF9A8B" stroke-width="2"/>`
        + `<circle cx="${fixed(hx)}" cy="${fixed(hy)}" r="7" fill="#B5271F" stroke="#FFFFFF" stroke-width="2.5"/>`;
    }

    if (active > 0) {
      const place = destinations[active];
      const [x, y, z] = projectPlace(place);
      if (z > 0) markup += label(`${place.pays} · ${place.ville}`, x, y);
    }
    svg.innerHTML = markup; // contenu issu uniquement de nos fichiers de données
  };

  /** Trajectoire en arc de Doha vers la destination, soulevée au-dessus du globe. */
  function arcPath(place, progress, project) {
    const target = toVector(place.lon, place.lat);
    const angle = Math.acos(clamp(homeVector.reduce((sum, v, i) => sum + v * target[i], 0), -1, 1));
    const sin = Math.sin(angle) || 1;
    const segments = 56;
    let path = '';
    let drawing = false;
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * progress;
      const a = Math.sin((1 - t) * angle) / sin;
      const b = Math.sin(t * angle) / sin;
      const [vx, vy, vz] = homeVector.map((v, axis) => a * v + b * target[axis]);
      const lat = Math.asin(clamp(vz, -1, 1));
      const height = 1 + 0.3 * Math.sin(Math.PI * t) * Math.min(1, 0.35 + angle / 0.9);
      const [x, y, z] = project(Math.atan2(vy, vx), Math.cos(lat), Math.sin(lat), height);
      const visible = z >= 0 || Math.hypot(x - CENTER, y - CENTER) > RADIUS;
      if (visible) path += `${drawing ? 'L' : 'M'}${fixed(x)} ${fixed(y)}`;
      drawing = visible;
    }
    return path;
  }
}

function label(text, x, y) {
  const width = text.length * 8.6 + 28;
  const left = clamp(x + 14, 4, 600 - width - 4);
  const top = y - 48;
  return `<rect x="${fixed(left)}" y="${fixed(top)}" width="${width.toFixed(0)}" height="34" rx="17" fill="#FBFAF7"/>`
    + `<text x="${fixed(left + 14)}" y="${fixed(top + 22)}" font-family="Public Sans, sans-serif" font-size="16" font-weight="700" fill="#14264B">${text}</text>`;
}
