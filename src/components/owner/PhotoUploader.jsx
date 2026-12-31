import { useRef, useState } from 'react';
import {
  UploadCloud,
  Trash2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Image as ImageIcon,
  Info,
} from 'lucide-react';
import {
  MAX_ROOM_IMAGES,
  SERVICE_CONFIG,
  validateRoomImageFile,
} from '../../services/roomService';

export default function PhotoUploader({ images = [], onChange }) {
  const inputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  const handleFiles = (fileList) => {
    setUploadError('');
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_ROOM_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setUploadError(`Maximum ${MAX_ROOM_IMAGES} photos allowed per room listing.`);
      return;
    }

    const validNext = [];
    const errors = [];

    for (const file of files.slice(0, remainingSlots)) {
      const validationMsg = validateRoomImageFile(file);
      if (validationMsg) {
        errors.push(validationMsg);
        continue;
      }
      validNext.push({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        type: file.type,
        isLocalPreview: true,
      });
    }

    if (files.length > remainingSlots) {
      errors.push(`Only ${remainingSlots} more photo(s) can be added (max ${MAX_ROOM_IMAGES}).`);
    }
    if (errors.length > 0) {
      setUploadError(errors.join(' '));
    }
    if (validNext.length > 0) {
      onChange([...images, ...validNext]);
    }
  };

  const removeImage = (id) => {
    onChange(images.filter((img) => img.id !== id));
  };

  const moveImage = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD6E2] bg-[#F5F8FA] px-6 py-8 text-center transition hover:border-[#14A38B] hover:bg-[#E6F6F3]/40"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#14A38B] shadow-sm">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-bold text-[#0B2A44]">
          Click to upload or drag &amp; drop room photos
        </p>
        <p className="mt-1 text-xs text-slate-500">
          JPG, PNG, or WebP · Max 5 MB per image · Up to {MAX_ROOM_IMAGES} photos
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
      </div>

      {/* Validation Error */}
      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Preview Grid with Reorder & Remove */}
      {images.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {images.map((img, index) => (
            <div
              key={img.id}
              className="group relative overflow-hidden rounded-2xl border border-[#DCE6EE] bg-white shadow-soft"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                <img
                  src={img.url}
                  alt={img.name || `Room photo ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-[#14A38B] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                    Cover Photo
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute right-2 top-2 rounded-full bg-[#0B2A44]/80 p-1.5 text-white transition hover:bg-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                <span className="truncate font-medium text-slate-600">
                  {img.name || `Photo ${index + 1}`}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    aria-label="Move photo earlier"
                    className="rounded-lg border border-[#DCE6EE] p-1 text-[#0B2A44] transition hover:bg-[#F5F8FA] disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    aria-label="Move photo later"
                    className="rounded-lg border border-[#DCE6EE] p-1 text-[#0B2A44] transition hover:bg-[#F5F8FA] disabled:opacity-35"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-[#EDF2F7] bg-white px-4 py-3 text-xs text-slate-500">
          <ImageIcon className="h-4 w-4 text-slate-400" />
          No photos added yet. The first uploaded photo becomes your cover image.
        </div>
      )}

      {/* Cloudinary Readiness Note */}
      <div className="flex items-start gap-2 rounded-xl bg-[#E6F6F3] px-3.5 py-2.5 text-xs text-[#0B2A44]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
        <span>
          {SERVICE_CONFIG.isCloudinaryConfigured
            ? 'Cloudinary environment variables detected — uploads ready.'
            : 'Cloudinary integration ready (local preview mode in Step 03). Configure VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in production to persist uploaded images.'}
        </span>
      </div>
    </div>
  );
}
