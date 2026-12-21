import { useRef } from "react";

import {
  UploadCloud,
  Trash2,
  RefreshCw,
  Image,
} from "lucide-react";

interface LogoEditorProps {
  file: File | null;
  preview: string;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export default function LogoEditor({
  file,
  preview,
  onUpload,
  onRemove,
}: LogoEditorProps) {

  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (selectedFile?: File) => {
    if (!selectedFile) return;

    const validTypes = [
      "image/png",
      "image/jpeg",
      "image/svg+xml",
    ];

    if (!validTypes.includes(selectedFile.type)) {
      alert("Please upload PNG, JPG or SVG.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      alert("Maximum file size is 10 MB.");
      return;
    }

    onUpload(selectedFile);
  };

  return (
    <div className="logo-editor">

      {/* Upload Area */}

      <label
        className="artwork-upload"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >

        <UploadCloud size={43} />

        <strong>
          Drop your logo here or{" "}
          <span>Browse files</span>
        </strong>

        <small>
          Supports: PNG, JPG, SVG (Max 10 MB)
        </small>

        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg"
          hidden
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

      </label>

      {/* Uploaded File */}

      {file && (
        <div className="uploaded-file">

          <div className="file-preview">

            {preview ? (
              <img
                src={preview}
                alt="Uploaded logo"
              />
            ) : (
              <Image size={28} />
            )}

          </div>

          <div className="file-information">

            <strong>{file.name}</strong>

            <small>
              {file.type.split("/")[1]?.toUpperCase()}
              {" · "}
              {(file.size / 1024).toFixed(0)} KB
            </small>

          </div>

          {/* Replace Button */}

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => inputRef.current?.click()}
            title="Replace logo"
          >
            <RefreshCw size={16} />
            <span>Replace</span>
          </button>

          {/* Delete Button */}

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={onRemove}
            title="Delete logo"
          >
            <Trash2 size={16} />
          </button>

        </div>
      )}

    </div>
  );
}