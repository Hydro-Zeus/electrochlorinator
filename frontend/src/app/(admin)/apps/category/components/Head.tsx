import React, { useEffect, useState, useCallback } from 'react';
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
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import { createCategory } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';

// Define CreateCategoryPayload interface (assuming it's defined in '@/types/api-types' but defining locally for self-containment in this response)
interface CreateCategoryPayload {
  name: string;
  comments?: string; // Made comments optional
}


const Head = ({ onCreated,lastUpdated }: { onCreated: () => void,lastUpdated: string }) => {
  const { isTrue: showModal, toggle: toggleModal } = useToggle();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateCategoryPayload>({
    defaultValues: {
      name: '',
      comments: ''
    }
  });

  const onSubmit = async (data: CreateCategoryPayload) => {
    setIsLoading(true);
    try {
      const res = await createCategory(data);
      showSuccessToast('Category Created', res.message || 'Category created successfully.');
      toggleModal();
      reset();
      onCreated();
    } catch (error: any) {
      console.error('Create Category Error:', error);
      showErrorToast('Error', error?.response?.data?.message || 'Failed to create category.');
    } finally {
      setIsLoading(false);
    }
  };

  const { userPermissions } = useAuth();

  const canCreateCategory = userPermissions.includes('all') || userPermissions.includes('add_category')

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <h3 className='mb-0 fs-4'>Category</h3>
              </div>
              {
                canCreateCategory && (
                  <Button variant="primary" className="btn mb-sm-0 mb-2" onClick={toggleModal}>
                    <IconifyIcon icon='tabler:plus' className="fs-20 me-2" /> Add Category
                  </Button>
                )
              }
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <div>
                  <IconifyIcon
                    icon="tabler:category"
                    className="fs-1 categoryIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Category</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}</h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={toggleModal} size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">Add Category</h4>
        </ModalHeader>
        <ModalBody>
          <div className='text-center mb-4'>
            <h3>Add New Category</h3>
            <p>Enter details to add a new category</p>
          </div>
          <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3" controlId="categoryName">
                  <Form.Label>Enter Category Name<span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Category name"
                    {...register('name', { required: 'Category name is required' })}
                  />
                  {errors.name && <small className="text-danger">{errors.name.message}</small>}
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={7}>
                <Form.Group className="mb-3" controlId="categoryComments">
                  <Form.Label>Add Comments</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Comments"
                    {...register('comments')}
                  />
                  {errors.comments && <small className="text-danger">{errors.comments.message}</small>}
                </Form.Group>
              </Col>
            </Row>

            <div className="text-center">
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  'Add Category'
                )}
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </>
  );
};

export default Head;
