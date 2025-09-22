import PageBreadcrumb from '@/components/PageBreadcrumb'
import { useParams } from 'react-router-dom'

const VariantPage = () => {
  const { variant } = useParams()

  return (
    <>
      <PageBreadcrumb title="Sub Categories" />
      {variant}
    </>
  )
}

export default VariantPage
