const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png"];
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

export const fileToDataUrl = (file, maxSize = 800, quality = 0.8) =>
  new Promise((resolve, reject) => {
    // Check the extension too, because some .jfif files report image/jpeg as their type
    const ext = file.name.split(".").pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_TYPES.includes(file.type)) {
      return reject(new Error("Only JPG and PNG images are allowed."));
    }

    // Keep PNG as PNG so transparent backgrounds stay transparent; save everything else as JPEG
    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL(outputType, quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image"));
    };

    img.src = url;
  });