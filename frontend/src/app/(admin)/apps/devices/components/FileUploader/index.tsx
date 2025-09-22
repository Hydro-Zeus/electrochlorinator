// src/components/FileUploader.tsx
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Button } from 'react-bootstrap';

interface FileUploaderProps {
  icon: string;
  text: string;
  extraText?: string;
  onFileUpload?: (files: File[]) => void;
  showPreview?: boolean;
  acceptedFileTypes?: string; // e.g., ".xlsx,.xls,.csv"
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  icon,
  text,
  extraText,
  onFileUpload,
  showPreview = false,
  acceptedFileTypes = 'image/*', // Default to images if not specified
}) => {
  const [files, setFiles] = useState<File[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file)
    })));
    if (onFileUpload) {
      onFileUpload(acceptedFiles);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes as any, // Type assertion for react-dropzone accept prop
    multiple: false, // Assuming single file upload for now, adjust if needed
  });

  const removeFile = (fileName: string) => {
    setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
    if (onFileUpload) {
      onFileUpload([]); // Notify parent that file is removed
    }
  };

  const thumbs = files.map(file => (
    <div key={file.name} className="d-flex align-items-center mt-2 p-2 border rounded">
      {showPreview && (
        <img
          src={(file as any).preview}
          alt={file.name}
          className="img-thumbnail me-2"
          style={{ width: '50px', height: '50px', objectFit: 'cover' }}
          onLoad={() => { URL.revokeObjectURL((file as any).preview); }}
        />
      )}
      <span className="me-auto">{file.name} - {(file.size / 1024).toFixed(2)} KB</span>
      <Button variant="danger" size="sm" onClick={() => removeFile(file.name)}>
        <IconifyIcon icon="tabler:x" />
      </Button>
    </div>
  ));

  return (
    <section>
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''}`}
        style={{
          border: '2px dashed #ccc',
          borderRadius: '5px',
          padding: '20px',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? '#f0f0f0' : '#fff',
        }}
      >
        <input {...getInputProps()} />
        <IconifyIcon icon={icon} className="fs-1" />
        <p className="mb-0">{text}</p>
        {extraText && <small className="text-muted">{extraText}</small>}
      </div>
      {thumbs.length > 0 && showPreview && (
        <aside className="mt-3">
          <h4>Selected files</h4>
          {thumbs}
        </aside>
      )}
    </section>
  );
};

export default FileUploader;