import React, { useState } from 'react';
import { Button, InputGroup, FormControl, Spinner, Alert } from 'react-bootstrap';
import { BASE_URL } from '../services/api';

interface FileData {
  filePath: string;
  fileType: string;
}

interface FileUploaderProps {
  onChange: (file: File) => void;
  onUpload: (fileData: FileData) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onChange, onUpload }) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
      setFileData(null);
      onChange(selectedFile);
    }
  };

  const handleFileUpload = async () => {
    if (loading || !file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Error al subir archivo');
      }

      const data: FileData = await res.json();
      setFileData(data);
      onUpload(data);
    } catch {
      setError('Error al subir archivo. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <InputGroup className="mb-3">
        <FormControl
          type="file"
          onChange={handleFileChange}
          aria-label="File"
          aria-describedby="basic-addon2"
        />
        <Button variant="outline-secondary" onClick={handleFileUpload} disabled={loading || !file}>
          {loading ? (
            <Spinner animation="border" role="status" size="sm" />
          ) : (
            'Subir Archivo'
          )}
        </Button>
      </InputGroup>
      <p className="mb-0">Selected file: {fileName}</p>
      {fileData && (
        <p className="mt-2">
          Archivo subido con éxito
        </p>
      )}
      {error && <Alert variant="danger" className="mt-2">{error}</Alert>}
    </div>
  );
};

export default FileUploader;
