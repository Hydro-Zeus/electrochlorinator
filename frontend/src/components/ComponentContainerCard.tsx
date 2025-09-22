import { ReactNode } from 'react'
import { Card, CardBody, CardHeader } from 'react-bootstrap'

type ContainerCardProps = {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  buttonContent?: ReactNode | ReactNode[];
}


const ComponentContainerCard = ({ title, description, children, buttonContent }: ContainerCardProps) => {
  return (
    <Card>
      <CardHeader className="border-0 border-bottom border-dashed d-flex justify-content-between align-items-center">
        <h4 className="header-title">{title}</h4>
        <div className="d-flex gap-2">
          {
            Array.isArray(buttonContent) ? buttonContent.map((btn, i) => (
              <div key={i}>{btn}</div>
            )) : buttonContent
          }
        </div>
      </CardHeader>
      <CardBody>
        {
          description &&
          <p className="text-muted">{description}</p>
        }
        {children}
      </CardBody>
    </Card>
  )
}

export default ComponentContainerCard