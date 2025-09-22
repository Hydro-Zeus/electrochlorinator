// ./FileUploader/index.tsx
import { Row, Col, Card, Button } from 'react-bootstrap'
import Dropzone from 'react-dropzone'
import useFileUploader from './useFileUploader'
import { Link } from 'react-router-dom'
import IconifyIcon from '@/components/wrappers/IconifyIcon'

type ChildrenProps = {
  icon?: string
  text?: string
  textClass?: string
  extraText?: string
}

export type FileType = File & {
  path?: string
  preview?: string
  formattedSize?: string
}

type FileUploaderProps = ChildrenProps & {
  onFileUpload?: (files: FileType[]) => void
  showPreview?: boolean
}

const FileUploader = ({ showPreview = true, onFileUpload, icon, extraText, text }: FileUploaderProps) => {
  const { selectedFiles, handleAcceptedFiles, removeFile } = useFileUploader(showPreview)

  // This handleDrop correctly calls handleAcceptedFiles (internal state)
  // and then calls onFileUpload (prop for parent component)
  const handleDrop = (acceptedFiles: FileType[]) => {
    handleAcceptedFiles(acceptedFiles);
    if (onFileUpload) {
      onFileUpload(acceptedFiles);
    }
  };

  return (
    <>
      <Dropzone onDrop={handleDrop} multiple={false} accept={{ // Good: single file, specific Excel types
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        'application/vnd.ms-excel': ['.xls'],
      }}>
        {({ getRootProps, getInputProps }) => (
          <div className="dropzone">
            <div className="dz-message needsclick" {...getRootProps()}>
              <input {...getInputProps()} />
              {icon && <IconifyIcon icon={icon} className={'text-muted h1'} />}
              {text && <h3 className='fs-5'>{text}</h3>} {/* Renders the 'text' prop */}
              <span className="text-muted fs-6 mb-2 d-block">{extraText}</span>
              <h4 className='btn btn-primary'>Import</h4>
            </div>
          </div>
        )}
      </Dropzone>

      {/* Only show preview if there are selected files and showPreview is true */}
      {showPreview && selectedFiles.length > 0 && (
        <div className="dropzone-previews mt-3">
          {(selectedFiles || []).map((file, idx) => {
            return (
              <Card className="mt-1 mb-0 shadow-none border" key={idx + '-file'}>
                <div className="p-2">
                  <Row className="align-items-center">
                    {/* For Excel files, preview will be null, show a generic icon/extension */}
                    {!file.preview && (
                      <Col xs={'auto'}>
                        <div className="avatar-sm">
                          <span className="avatar-title bg-primary rounded">
                            {file.name.split('.').pop()?.toUpperCase() || 'FILE'}
                          </span>
                        </div>
                      </Col>
                    )}
                    <Col className="ps-0">
                      <Link to="" className="text-muted fw-bold">
                        {file.name}
                      </Link>
                      <p className="mb-0">
                        <strong>{file.formattedSize}</strong>
                      </p>
                    </Col>
                    <Col className="text-end">
                      <Link to="" className="btn btn-link btn-lg text-muted shadow-none" onClick={() => removeFile(file)}>
                        <IconifyIcon icon="ri:close-line" className="text-danger" />
                      </Link>
                    </Col>
                  </Row>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}

export { FileUploader }