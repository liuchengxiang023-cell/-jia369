/**
 * Converts a File object to a Base64 string.
 * Strips the data URL prefix (e.g., "data:video/mp4;base64,") to get raw base64.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Split to get the base64 part only
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Validates file size and type.
 * Limit set to 20MB for browser performance reasons.
 */
export const validateFile = (file: File): string | null => {
  const maxSizeInBytes = 20 * 1024 * 1024; // 20MB
  const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

  if (!allowedTypes.includes(file.type)) {
    return 'Invalid file type. Please upload MP4, WebM, or MOV.';
  }

  if (file.size > maxSizeInBytes) {
    return 'File too large. Please upload a video smaller than 20MB for this demo.';
  }

  return null;
};
