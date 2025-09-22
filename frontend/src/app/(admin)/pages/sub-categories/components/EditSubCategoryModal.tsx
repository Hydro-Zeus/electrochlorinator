import React, { useEffect, useState } from "react";
import {
  Modal, ModalHeader, ModalBody, Row, Col, Form, Button, TabContainer, TabContent, TabPane, Nav, NavItem, Spinner
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import { updateSubCategory } from "@/api/adminApi"; // Adjust path as needed
import { showSuccessToast, showErrorToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";

interface SubCategoryData {
  id: string;
  name: string;
  comments?: string;
}

interface EditSubCategoryModalProps {
  show: boolean;
  onHide: () => void;
  subCategory: SubCategoryData | null;
  onSuccess: () => void;
}

const EditSubCategoryModal: React.FC<EditSubCategoryModalProps> = ({
  show,
  onHide,
  subCategory,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(false);
  const { register, reset, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: "", comments: "" }
  });

  useEffect(() => {
    if (show && subCategory) {
      reset({ name: "", comments: "" });
      setActiveTab("general");
    }
  }, [show, subCategory, reset]);

  const buildPayload = (data: any) => {
    const payload: any = {};
    // if user entered value, use it else old
    if (data.name && data.name.trim()) payload.name = data.name;
    else if (subCategory?.name) payload.name = subCategory.name;
    if (data.comments && data.comments.trim()) payload.comments = data.comments;
    else if (subCategory?.comments) payload.comments = subCategory.comments;
    return payload;
  };

  const onSubmit = async (data: any) => {
    if (!subCategory) return;
    const payload = buildPayload(data);
    if (!payload.name && !payload.comments) {
      showErrorToast("No changes", "Enter at least one value.");
      return;
    }
    setLoading(true);
    try {
      await updateSubCategory(subCategory.id, payload);
      showSuccessToast("Success", "Sub Category updated successfully.");
      onSuccess();
    } catch (err: any) {
      showErrorToast("Update failed", err?.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <ModalHeader closeButton>
        <h4 className="modal-title">Edit Sub Category</h4>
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
                    <Row className="mb-3">
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Current Name</Form.Label>
                          <Form.Control value={subCategory?.name || ""} readOnly />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>New Name</Form.Label>
                          <Form.Control
                            placeholder="Enter new subcategory name"
                            {...register("name")}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row className="mb-3">
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Enter comments</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            placeholder="Comments"
                            {...register("comments")}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <div className="d-flex justify-content-end">
                      <Button type="submit" variant="primary" disabled={loading}>
                        {loading && <Spinner animation="border" size="sm" className="me-2" />}
                        Save changes
                      </Button>
                    </div>
                  </Form>
                </TabPane>
              </TabContent>
            </Col>
          </Row>
        </TabContainer>
      </ModalBody>
    </Modal>
  );
};

export default EditSubCategoryModal;