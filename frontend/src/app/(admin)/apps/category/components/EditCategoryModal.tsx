import React, { useEffect, useState } from 'react';
import {
  Modal, ModalHeader, ModalBody,
  Row, Col, Form, Button,
  TabContainer, TabContent, TabPane,
  Nav, NavItem, Spinner
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { showToast, showErrorToast, showSuccessToast } from '@/helpers/showToast';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { updateCategory } from '@/api/adminApi';

interface CategoryData {
  id: string;
  name: string;
  comments?: string;
  last_updated?: string;
  // any other fields you have
}

interface EditCategoryModalProps {
  show: boolean;
  onHide: () => void;
  category: CategoryData | null;
  onSuccess: () => void;
}

interface EditCategoryPayload {
  name?: string;
  comments?: string;
}

const EditCategoryModal: React.FC<EditCategoryModalProps> = ({ show, onHide, category, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditCategoryPayload>({
    defaultValues: {
      name: '',
      comments: '',
    }
  });

  useEffect(() => {
    if (show && category) {
      reset({
        name: '',
        comments: '',
      })
      setActiveTab('general');
    }
  }, [show, category, reset]);

  const buildPayload = (data: EditCategoryPayload) => {
    const payload: EditCategoryPayload = {};
    for (const key in data) {
      if (data[key] != null && data[key]?.toString().trim() !== '') {
        payload[key as keyof EditCategoryPayload] = data[key as keyof EditCategoryPayload];
      } else if (category && category[key as keyof CategoryData]) {
        payload[key as keyof EditCategoryPayload] = category[key as keyof CategoryData] as string;
      }
    }
    return payload;
  }

  const onSubmit = async (data: EditCategoryPayload) => {
    if (!category) return;
    const payload = buildPayload(data);

    if (Object.keys(payload).length === 0) {
      showErrorToast("No changes", "Please update at least one field before submitting.");
      return;
    }

    setLoading(true);
    try {
      await updateCategory(category.id, payload);
      showSuccessToast('Success', 'Category updated successfully.');
      onSuccess();
    } catch (error: any) {
      showErrorToast('Error', error?.response?.data?.message || 'Failed to update category.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <ModalHeader closeButton>
        <h5>Edit Category</h5>
      </ModalHeader>
      <ModalBody>
        <TabContainer activeKey={activeTab} onSelect={k => setActiveTab(k as string)}>
          <Row>
            <Col sm={3}>
              <Nav variant="pills" className="flex-column">
                <NavItem>
                  <Nav.Link eventKey="general"><IconifyIcon icon="tabler:settings" /> General</Nav.Link>
                </NavItem>
              </Nav>
            </Col>
            <Col sm={9}>
              <TabContent>
                <TabPane eventKey="general">
                  <Form onSubmit={handleSubmit(onSubmit)}>
                    <Row className='mb-2'>
                      <Col md={6}><strong>Current Value</strong></Col>
                      <Col md={6}><strong>New Value</strong></Col>
                    </Row>
                    <Row className='mb-3'>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Current Name</Form.Label>
                          <Form.Control value={category?.name || ''} readOnly />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>New Name</Form.Label>
                          <Form.Control
                            {...register('name', { required: 'Category name is required' })}
                            placeholder="Enter new category name"
                            isInvalid={!!errors.name}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.name?.message}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row className='mb-3'>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Current Comments</Form.Label>
                          <Form.Control
                            value={category?.comments || ''}
                            as="textarea"
                            rows={5}
                            readOnly
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>New Comments</Form.Label>
                          <Form.Control
                            {...register('comments')}
                            as="textarea"
                            rows={5}
                            placeholder="Enter new comments"
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Button type="submit" disabled={loading} className="float-end">
                      {loading && <Spinner animation="border" size="sm" className="me-2" />} Save Changes
                    </Button>
                  </Form>
                </TabPane>
              </TabContent>
            </Col>
          </Row>
        </TabContainer>
      </ModalBody>
    </Modal>
  );
}

export default EditCategoryModal;