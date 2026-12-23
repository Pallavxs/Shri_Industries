import React, { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Camera, Trash2, Upload, ZoomIn, Move, X, Check } from 'lucide-react';
import { userService } from '../../services/userService';
import { setUser } from '../../redux/slices/authSlice';
import UserAvatar from '../common/UserAvatar';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ProfilePictureManager({ user, headerOnly = false }) {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const imageRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropOpen, setCropOpen] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [removing, setRemoving] = useState(false);

  const currentUrl = user?.profilePicture?.url || user?.avatar?.url || '';

  const resetEditor = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setCropOpen(false);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Only JPG, JPEG, PNG, and WEBP images are allowed.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      toast.error('Image must be 5 MB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setCropOpen(true);
  };

  const createCroppedBlob = async () => {
    const img = imageRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return selectedFile;
    }

    const canvas = document.createElement('canvas');
    const size = 400;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return selectedFile;

    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
    const baseScale = size / minSide;
    const drawW = img.naturalWidth * baseScale * zoom;
    const drawH = img.naturalHeight * baseScale * zoom;
    const ratio = size / 220;
    const drawX = (size - drawW) / 2 + offsetX * ratio;
    const drawY = (size - drawH) / 2 + offsetY * ratio;

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], selectedFile.name || 'profile.png', { type: blob.type }));
          } else {
            resolve(selectedFile);
          }
        },
        selectedFile.type === 'image/png' ? 'image/png' : 'image/jpeg',
        0.92
      );
    });
  };

  const handleSavePicture = async () => {
    if (!selectedFile || uploading) return;
    setUploading(true);
    setUploadProgress(10);
    try {
      const croppedFile = await createCroppedBlob();
      const fd = new FormData();
      fd.append('profilePicture', croppedFile);

      const { data } = await userService.uploadProfilePicture(fd, (evt) => {
        if (evt?.total) {
          setUploadProgress(Math.min(95, Math.round((evt.loaded * 100) / evt.total)));
        }
      });

      setUploadProgress(100);
      dispatch(setUser(data.user));
      toast.success(data.message || 'Profile picture updated.');
      resetEditor();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload profile picture.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePicture = async () => {
    if (!currentUrl || removing || uploading) return;
    setRemoving(true);
    try {
      const { data } = await userService.removeProfilePicture();
      dispatch(setUser(data.user));
      toast.success(data.message || 'Profile picture removed.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove profile picture.');
    } finally {
      setRemoving(false);
    }
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offsetX, y: e.clientY - offsetY });
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    setOffsetX(Math.max(-100, Math.min(100, e.clientX - dragStart.x)));
    setOffsetY(Math.max(-100, Math.min(100, e.clientY - dragStart.y)));
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        aria-label="Select profile picture"
        className="hidden"
      />

      {headerOnly ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Change profile picture"
          aria-label="Change profile picture"
          className="group relative rounded-full focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
        >
          <UserAvatar user={user} size="xl" className="border-2 border-[#087FC1]/30" />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-[#103765]/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="h-5 w-5" />
          </span>
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload or change profile picture"
            aria-label="Upload or change profile picture"
            className="group relative rounded-full focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
          >
            <UserAvatar user={user} size="xl" className="border-2 border-[#087FC1]/30" />
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-[#103765]/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="h-5 w-5" />
            </span>
          </button>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading || removing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full border border-[#087FC1] px-4 py-2 text-xs font-bold text-[#087FC1] transition-colors hover:bg-blue-50 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                {currentUrl ? 'Change Picture' : 'Upload Picture'}
              </button>

              {currentUrl && (
                <button
                  type="button"
                  disabled={removing || uploading}
                  onClick={handleRemovePicture}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-[#D71920] transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {removing ? 'Removing...' : 'Remove Picture'}
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#64748B]">
              JPG, JPEG, PNG, or WEBP up to 5 MB. Circular crop &amp; zoom available before saving.
            </p>
          </div>
        </div>
      )}

      {/* Circular Crop & Reposition Modal */}
      {cropOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#103765]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Adjust Profile Picture"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading text-lg font-extrabold text-[#103765]">
                Adjust Profile Picture
              </h3>
              <button
                type="button"
                disabled={uploading}
                onClick={resetEditor}
                aria-label="Close crop modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center">
              {/* Circular Crop Frame */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="relative h-[220px] w-[220px] cursor-grab overflow-hidden rounded-full border-4 border-[#087FC1]/30 bg-slate-100 shadow-inner active:cursor-grabbing"
              >
                <img
                  ref={imageRef}
                  src={previewUrl}
                  alt="Profile crop preview"
                  draggable={false}
                  style={{
                    transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                  }}
                  className="h-full w-full select-none object-cover transition-transform duration-75"
                />
              </div>

              <p className="mt-2 flex items-center gap-1 text-[11px] text-[#64748B]">
                <Move className="h-3.5 w-3.5" />
                Drag image or use sliders to reposition
              </p>

              {/* Zoom & Position Controls */}
              <div className="mt-4 w-full space-y-3">
                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-bold text-[#103765]">
                    <span className="inline-flex items-center gap-1">
                      <ZoomIn className="h-3.5 w-3.5 text-[#087FC1]" /> Zoom
                    </span>
                    <span>{zoom.toFixed(2)}x</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-[#087FC1]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                      Horizontal
                    </label>
                    <input
                      type="range"
                      min="-80"
                      max="80"
                      value={offsetX}
                      onChange={(e) => setOffsetX(Number(e.target.value))}
                      className="w-full accent-[#087FC1]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                      Vertical
                    </label>
                    <input
                      type="range"
                      min="-80"
                      max="80"
                      value={offsetY}
                      onChange={(e) => setOffsetY(Number(e.target.value))}
                      className="w-full accent-[#087FC1]"
                    />
                  </div>
                </div>
              </div>

              {uploading && (
                <div className="mt-4 w-full">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-[#087FC1]">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-[#087FC1] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={uploading}
                onClick={resetEditor}
                className="btn-outline px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={handleSavePicture}
                className="btn-primary px-5 py-2 text-xs disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {uploading ? 'Saving...' : 'Save Picture'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
