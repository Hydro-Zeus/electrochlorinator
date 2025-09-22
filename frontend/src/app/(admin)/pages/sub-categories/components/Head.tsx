import { createSubCategory, fetchAllCategories } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { deviceIdHide } from '@/helpers/helper';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { CreateSubCategoryPayload } from '@/types/api-types';
import dayjs from 'dayjs';
import * as React from 'react';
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
import { Link, useParams } from 'react-router-dom';

const Head = ({ onCreated,lastUpdated, subcategoryData }: { onCreated: () => void,lastUpdated: string, subcategoryData: any }) => {
  const { subcategory } = useParams<{ subcategory: string }>();
  const { isTrue: signUpModal, toggle: toggleSignUp } = useToggle();
  const [isLoading, setIsLoading] = React.useState(false);
  const [categories, setCategories] = React.useState<any[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateSubCategoryPayload>({
    defaultValues: {
      name: '',
      category_id: '',
      comments: ''
    }
  });

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetchAllCategories(1, 100);
        setCategories(res?.data?.categories || []);
      } catch (err) {
        console.error('Error fetching categories:', err);
        showErrorToast('Error', 'Failed to load categories');
      }
    };

    if (signUpModal) fetchCategories();
  }, [signUpModal]);

  const onSubmit = async (data: CreateSubCategoryPayload) => {
    setIsLoading(true);
    try {
      const res = await createSubCategory(data);
      showSuccessToast('Sub Category Created', res?.message || 'Successfully created sub category.');
      reset();
      toggleSignUp();
      onCreated();
    } catch (err: any) {
      console.error('Sub Category Error:', err);
      showErrorToast('Error', err?.response?.data?.message || 'Failed to create sub category');
    } finally {
      setIsLoading(false);
    }
  };
  const { userPermissions } = useAuth();

  const canCreateSubCategory = userPermissions.includes('all') || userPermissions.includes('add_sub_category')
  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon="tabler:category" className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <Link to='/apps/categories'>Categories</Link> /
                <h3 className="mb-0 fs-4"> {subcategoryData?.category_name}</h3>
              </div>
              {
                canCreateSubCategory && (
                  <Button variant="primary" onClick={toggleSignUp}>
                    <IconifyIcon icon="tabler:plus" className="fs-20 me-2" />
                    Add Sub Category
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
                    className="fs-1 subcategoryIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Sub Categories</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}
                    {/* {last_updated_at
                      ? new Date(last_updated_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                      : 'N/A'} */}
                  </h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      {
        canCreateSubCategory && (
          <Modal show={signUpModal} onHide={toggleSignUp} size="xl">
            <ModalHeader closeButton>
              <h4 className="modal-title">Add Sub Category</h4>
            </ModalHeader>
            <ModalBody>
              <div className="text-center mb-4">
                <h3>Add New Sub Category</h3>
                <p>Enter details to tag a new sub category</p>
              </div>

              <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3" controlId="subcategoryName">
                      <Form.Label>Sub Category Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter sub category name"
                        {...register('name', { required: 'Sub Category name is required' })}
                        className={errors.name ? 'is-invalid' : ''}
                      />
                      {errors.name && <small className="text-danger">{errors.name.message}</small>}
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Choose Category</Form.Label>
                      <Form.Select
                        {...register('category_id', { required: 'Category is required' })}
                        className={errors.category_id ? 'is-invalid' : ''}
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </Form.Select>
                      {errors.category_id && <small className="text-danger">{errors.category_id.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Comments</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Add comments"
                        {...register('comments')}
                        className={errors.comments ? 'is-invalid' : ''}
                      />
                      {errors.comments && <small className="text-danger">{errors.comments.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-center">
                  <Button type="submit" variant="primary" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Creating...
                      </>
                    ) : (
                      'Create Sub Category'
                    )}
                  </Button>
                </div>
              </Form>
            </ModalBody>
          </Modal>
        )
      }
    </>
  );
};

export default Head;
