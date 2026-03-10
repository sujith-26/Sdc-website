import { useState, useRef, useCallback } from 'react';
import { HiPhotograph, HiX, HiUpload } from 'react-icons/hi';

export default function ImageDropzone({ value, onChange, className = '' }) {
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    onChange(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }, [onChange]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setPreview(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const displayImage = preview || (typeof value === 'string' ? value : null);

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleInputChange}
        className="hidden"
      />

      {displayImage ? (
        <div className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-dark-600">
          <img src={displayImage} alt="Preview" className="w-full h-40 object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white/90 text-gray-800 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={clear}
              className="bg-red-500/90 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`w-full h-40 rounded-xl border-2 border-dashed transition-colors flex flex-col items-center justify-center gap-2 ${
            dragOver
              ? 'border-accent bg-accent/5'
              : 'border-gray-200 dark:border-dark-600 hover:border-accent/50 hover:bg-accent/5'
          }`}
        >
          <HiUpload className="w-8 h-8 text-gray-400" />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Drop image here or <span className="text-accent font-medium">browse</span>
          </p>
          <p className="text-[10px] text-gray-400">JPEG, PNG, GIF, WebP • Max 5MB</p>
        </button>
      )}
    </div>
  );
}
