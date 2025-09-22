import PageBreadcrumb from '@/components/PageBreadcrumb'
import { useParams } from 'react-router-dom'

const SubCategoryPage = () => {
  const { subcategory } = useParams()

  return (
    <>
      <PageBreadcrumb title="Sub Categories" />
      <h3>{subcategory}</h3>
    </>
  )
}

export default SubCategoryPage