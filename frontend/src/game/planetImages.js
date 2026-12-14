// The 24 planet looks of the previous web client (resized to 512 px webp).
// Planet.planetLookNumber is drawn by RandomDraw.planetLookNumberDraw() in the range 1–24.
const modules = import.meta.glob('../assets/planets/*.webp', { eager: true, import: 'default' });

const images = {};
for (const [path, url] of Object.entries(modules)) {
  const number = Number(path.match(/(\d+)\.webp$/)[1]);
  images[number] = url;
}

export const planetImage = (lookNumber) => images[lookNumber] || images[((Number(lookNumber) || 1) % 24) + 1];
