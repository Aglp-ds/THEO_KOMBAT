export function loadImage(url, { ImageType = Image, timeout = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    const image = new ImageType();
    const finish = (error) => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      if (error) reject(new Error(`No se pudo cargar imagen: ${url} (${error})`));
      else resolve(image);
    };
    const timer = setTimeout(() => finish('tiempo agotado'), timeout);
    image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0 ? null : 'dimensiones inválidas');
    image.onerror = () => finish('archivo ausente o inválido');
    image.src = url;
  });
}
