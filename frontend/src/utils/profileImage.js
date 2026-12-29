const MAX_BYTES = 900 * 1024;

const readAsDataUrl = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error("No se pudo procesar la imagen."));
  reader.readAsDataURL(blob);
});

export async function compressProfileImage(file) {
  if (!file?.type.startsWith("image/")) throw new Error("Selecciona un archivo de imagen.");
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let scale = Math.min(1, 600 / Math.max(image.width, image.height));

  try {
    for (let resize = 0; resize < 5; resize += 1) {
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se pudo procesar la imagen.");
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (let quality = 0.86; quality >= 0.5; quality -= 0.12) {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
        if (blob && blob.size <= MAX_BYTES && ["image/webp", "image/jpeg", "image/png"].includes(blob.type)) {
          return await readAsDataUrl(blob);
        }
      }
      scale *= 0.72;
    }
  } finally {
    image.close();
  }
  throw new Error("No se pudo reducir la imagen por debajo de 900 KB.");
}
