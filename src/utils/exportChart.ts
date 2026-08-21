export const exportContainerAsPng = (containerId: string, filename: string = 'chart.png'): void => {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Element with id "${containerId}" not found for export.`);
    return;
  }

  const svgElement = container.querySelector('svg');
  if (!svgElement) {
    console.error('No SVG found inside container to export');
    return;
  }

  try {
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const rect = svgElement.getBoundingClientRect();
      canvas.width = rect.width * 2; // High DPI export
      canvas.height = rect.height * 2;
      const context = canvas.getContext('2d');
      if (context) {
        context.scale(2, 2);
        context.fillStyle = document.documentElement.classList.contains('dark') ? '#1e293b' : '#ffffff';
        context.fillRect(0, 0, rect.width, rect.height);
        context.drawImage(image, 0, 0, rect.width, rect.height);

        const png = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = png;
        downloadLink.download = filename;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    };
    image.src = blobURL;
  } catch (err) {
    console.error('Failed to export chart as PNG:', err);
  }
};
