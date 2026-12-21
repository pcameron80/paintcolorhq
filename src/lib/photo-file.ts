// Which files the photo color identifier will try to open, and what to say when
// the browser cannot. iPhones save photos as HEIC, which Safari displays and
// most other browsers do not, so that is the case worth naming.

interface FileInfo {
  name: string;
  type: string;
}

export function isHeic(file: FileInfo): boolean {
  return /^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

/** Some systems report no type at all for a HEIC file, so the name counts too. */
export function looksLikePhoto(file: FileInfo): boolean {
  return file.type.startsWith("image/") || isHeic(file);
}

export function photoErrorMessage(file: FileInfo): string {
  if (isHeic(file)) {
    return "This browser can't open that photo. It is a HEIC file, the format iPhones save photos in. Take a screenshot of the photo and choose the screenshot, or save the photo as a JPG and try again.";
  }
  if (!looksLikePhoto(file)) return "That file is not a photo. Choose a JPG, PNG or WebP image.";
  return "This browser can't open that photo. The file may be damaged or in a format the browser doesn't support. Try a JPG or PNG, or take a screenshot of the photo and choose that.";
}
