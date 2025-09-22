import { createCategory } from '@/api/adminApi'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { showErrorToast, showSuccessToast } from '@/helpers/showToast'
import useToggle from '@/hooks/useToggle'
import { CreateCategoryPayload } from '@/types/api-types'
import * as React from 'react'
import {
  Card,
  CardHeader,
  Button,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Spinner
} from 'react-bootstrap'
import { useForm, useFieldArray } from 'react-hook-form'

const Head = () => {
  const { isTrue: signUpModal, toggle: toggleSignUp } = useToggle()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<CreateCategoryPayload>({
    defaultValues: {
      name: '',
      subcategories: [{ name: '' }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'subcategories'
  })

  const onSubmit = async (data: CreateCategoryPayload) => {

    setIsLoading(true)
    try {
      const res = await createCategory(data)
      showSuccessToast('Category Created', res.message || 'Category and subcategories created successfully.')
      toggleSignUp()
      reset()
    } catch (error) {
      console.error('Create Category Error:', error)
      showErrorToast('Error', error?.response?.data?.message || 'Failed to create category.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card>
            <CardHeader className="justify-content-between d-sm-flex gap-2">
              <form className="row g-2 align-items-center">
                <Col xs={'auto'}>
                  <div className="d-flex align-items-center gap-3">
                    <div>
                      <h4>Device Data (5)</h4>
                    </div>
                  </div>
                </Col>
                {/* <Col xs={'auto'}>
                  <div className="d-flex">
                    <label className="d-flex align-items-center fw-semibold">Sort</label>
                    <select className="form-select d-inline-block ms-2">
                      <option>Date</option>
                      <option>Name</option>
                      <option>End Date</option>
                      <option>Start Date</option>
                    </select>
                  </div>
                </Col>
                <Col xs={'auto'}>
                  <div className="d-flex align-items-start flex-wrap">
                    <label htmlFor="membersearch-input" className="visually-hidden">Search</label>
                    <input type="search" className="form-control border-light bg-light bg-opacity-50" id="membersearch-input" placeholder="Search..." />
                  </div>
                </Col> */}
              </form>
              <div className='d-flex gap-2'>
                <Button variant="primary" className="btn btn-secondary mb-sm-0 mb-2" onClick={toggleSignUp}>
                  Export Data
                </Button>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal show={signUpModal} onHide={toggleSignUp}>
        <ModalHeader closeButton>
          <h4 className="modal-title">Add New Category</h4>
        </ModalHeader>
        <ModalBody>
          <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
            {/* Category Name */}
            <Form.Group className="mb-3" controlId="categoryName">
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category name"
                {...register('name', { required: 'Category name is required' })}
              />
              {errors.name && <small className="text-danger">{errors.name.message}</small>}
            </Form.Group>

            {/* Subcategories */}
            <Form.Label>Subcategories</Form.Label>
            {fields.map((field, index) => (
              <div key={field.id} className="d-flex gap-2 align-items-start mb-2">
                <div style={{ flex: 1 }}>
                  <Form.Control
                    type="text"
                    placeholder={`Subcategory #${index + 1}`}
                    {...register(`subcategories.${index}.name`, {
                      required: 'Subcategory name is required'
                    })}
                  />
                  {errors.subcategories?.[index]?.name && (
                    <small className="text-danger">
                      {errors.subcategories[index].name?.message}
                    </small>
                  )}
                </div>

                {fields.length > 1 && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}

            <div className="mb-3 text-end">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => append({ name: '' })}
              >
                + Add Subcategory
              </Button>
            </div>

            <div className="text-center">
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  'Create Category'
                )}
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </>
  )
}

export default Head
