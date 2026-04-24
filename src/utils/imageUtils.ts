export async function fileToMaterialImage(file: File) {
  return {
    blob: file,
    mimeType: file.type,
    name: file.name,
  };
}

export function imageToObjectUrl(image?: { blob?: Blob }): string | undefined {
  if (!image?.blob) return undefined;
  return URL.createObjectURL(image.blob);
}
