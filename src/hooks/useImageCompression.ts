import { useState } from 'react';
import { compressImage } from '../utils/imageCompression';

export function useImageCompression() {
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionError, setCompressionError] = useState<string | null>(null);

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      setCompressedBlob(null);
      setPreviewUrl(null);
      setCompressionError(null);
      return;
    }

    setIsCompressing(true);
    setCompressionError(null);

    try {
      const blob = await compressImage(file);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setCompressedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      setCompressionError(
        err instanceof Error ? err.message : 'Erro ao processar imagem.'
      );
      setCompressedBlob(null);
      setPreviewUrl(null);
    } finally {
      setIsCompressing(false);
    }
  };

  const clearPhoto = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setCompressedBlob(null);
    setPreviewUrl(null);
    setCompressionError(null);
  };

  return {
    compressedBlob,
    previewUrl,
    isCompressing,
    compressionError,
    handleFileChange,
    clearPhoto,
  };
}
