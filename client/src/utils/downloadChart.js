// Turns the Recharts <svg> inside `container` into a PNG file.
export function downloadChartPng(container, { title = 'chart', dark = false }) {
  const svg = container?.querySelector('svg.recharts-surface');
  if (!svg) return false;
  const { width, height } = svg.getBoundingClientRect();
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', width);
  clone.setAttribute('height', height);
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  const img = new Image();
  img.onload = () => {
    const scale = 2, top = title ? 48 : 0;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = (height + top) * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = dark ? '#111833' : '#ffffff';
    ctx.fillRect(0, 0, width, height + top);
    if (title) {
      ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(title, 20, 32);
    }
    ctx.drawImage(img, 0, top, width, height);
    canvas.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${(title || 'chart').replace(/[^\w-]+/g, '_')}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  };
  img.src = url;
  return true;
}
