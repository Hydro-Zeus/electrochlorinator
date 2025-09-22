import {
  createVariant,
  fetchAllCategories,
  fetchAllSubCategories
} from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { CreateVariantPayload } from '@/types/api-types';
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
import { Link } from 'react-router-dom';

const Head = ({ onCreated,lastUpdated, variantData }: { onCreated: () => void,lastUpdated: string, variantData: any }) => {
  const { isTrue: signUpModal, toggle: toggleSignUp } = useToggle();
  const [isLoading, setIsLoading] = React.useState(false);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [subCategories, setSubCategories] = React.useState<any[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue, // Get setValue from useForm
    watch // Get watch from useForm
  } = useForm<CreateVariantPayload>({
    defaultValues: {
      name: '',
      category_id: '',
      subcategory_id: '',
      comments: ''
    }
  });

  const watchedCategoryId = watch('category_id'); // Watch for changes in category_id

  React.useEffect(() => {
    const fetchCats = async () => {
      try {
        const catRes = await fetchAllCategories(1, 100);
        setCategories(catRes?.data?.categories || []);
      } catch (err) {
        showErrorToast('Error', 'Failed to load categories');
      }
    };

    if (signUpModal) {
      fetchCats();
      // Reset subcategories and selected category when modal opens
      setSubCategories([]);
      setSelectedCategoryId('');
      setValue('subcategory_id', ''); // Clear subcategory selection
    }
  }, [signUpModal, setValue]); // Added setValue to dependency array

  React.useEffect(() => {
    const fetchSubs = async () => {
      if (watchedCategoryId) { // Fetch subcategories only if a category is selected
        try {
          const subRes = await fetchAllSubCategories(1, 100, watchedCategoryId); // Pass selectedCategoryId
          setSubCategories(subRes?.data?.subcategories || []);
        } catch (err) {
          showErrorToast('Error', 'Failed to load subcategories');
          setSubCategories([]); // Clear subcategories on error
        }
      } else {
        setSubCategories([]); // Clear subcategories if no category is selected
        setValue('subcategory_id', ''); // Clear subcategory selection
      }
    };

    fetchSubs();
  }, [watchedCategoryId, setValue]); // Re-run when watchedCategoryId changes

  const onSubmit = async (data: CreateVariantPayload) => {
    setIsLoading(true);
    try {
      const res = await createVariant(data);
      showSuccessToast('Variant Created', res?.message || 'Variant created successfully.');
      toggleSignUp();
      reset();
      onCreated();
    } catch (err: any) {
      showErrorToast('Error', err?.response?.data?.message || 'Failed to create variant.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCategoryId = e.target.value;
    setValue('category_id', newCategoryId); // Update react-hook-form value
    setSelectedCategoryId(newCategoryId); // Update local state for effect dependency
    setValue('subcategory_id', ''); // Clear subcategory when category changes
    setSubCategories([]); // Immediately clear subcategories
  };

  const { userPermissions } = useAuth();

  const canCreateVariant = userPermissions.includes('all') || userPermissions.includes('add_variant')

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
                  <Link to="/apps/categories">Categories</Link> /
                  {/* <Link to="/apps/categories">Categories</Link> /
                  <Link to={`/apps/categories/${variantData?.sub_category_id}`}>{variantData?.category_name}</Link> /
                  <Link to={`/apps/categories/${variantData?.sub_category_id}`}>{variantData?.subcategory_name}</Link> / */}
                <h3 className='mb-0 fs-4'>{variantData?.category_name}</h3> /
                <h3 className='mb-0 fs-4'>{variantData?.subcategory_name}</h3> /
                <h3 className='mb-0 fs-4'>Variants</h3>
              </div>
              {
                canCreateVariant && (
                  <Button variant="primary" onClick={toggleSignUp}>
                    <IconifyIcon icon="tabler:plus" className="fs-20 me-2" />
                    Add Variant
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
                    className="fs-1 variantIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Variants</h3>
                  <h5 className="mb-0 fs-5">Last Updated On:{lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}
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
        canCreateVariant && (
          <Modal show={signUpModal} onHide={toggleSignUp} size='xl'>
            <ModalHeader closeButton>
              <h4 className="modal-title">Add Variant</h4>
            </ModalHeader>
            <ModalBody>
              <div className="text-center mb-4">
                <h3>Add New Variant</h3>
                <p>Enter details to add a new variant</p>
              </div>
              <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
                <Row>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Variant Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter variant name"
                        {...register('name', { required: 'Name is required' })}
                      />
                      {errors.name && <small className="text-danger">{errors.name.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        {...register('category_id', { required: 'Category is required' })}
                        onChange={handleCategoryChange} // Add onChange handler
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </Form.Select>
                      {errors.category_id && <small className="text-danger">{errors.category_id.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Subcategory</Form.Label>
                      <Form.Select
                        {...register('subcategory_id', { required: 'Subcategory is required' })}
                        disabled={!watchedCategoryId || subCategories.length === 0} // Disable if no category selected or no subcategories
                      >
                        <option value="">Select Subcategory</option>
                        {subCategories.length > 0 ? (
                          subCategories.map((sub) => (
                            <option key={sub.id} value={sub.id}>{sub.name}</option>
                          ))
                        ) : (
                          <option value="" disabled>No subcategories found for selected category</option>
                        )}
                      </Form.Select>
                      {errors.subcategory_id && <small className="text-danger">{errors.subcategory_id.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={9}>
                    <Form.Group className="mb-3">
                      <Form.Label>Comments</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Enter comments"
                        {...register('comments', { required: 'Comments are required' })}
                      />
                      {errors.comments && <small className="text-danger">{errors.comments.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-center">
                  <Button type="submit" variant="primary" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Spinner size="sm" animation="border" className="me-2" />
                        Creating...
                      </>
                    ) : (
                      'Create Variant'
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