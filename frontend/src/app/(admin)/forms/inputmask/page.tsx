import ComponentContainerCard from '@/components/ComponentContainerCard'

import PageBreadcrumb from '@/components/PageBreadcrumb'
import { Col, Row } from 'react-bootstrap'
import InputMask from './component/InputMask'


const InputmaskPage = () => {
  return (
    <>
      <PageBreadcrumb title='Input Mask' />
      <InputMask />
    </>
  )
}

export default InputmaskPage