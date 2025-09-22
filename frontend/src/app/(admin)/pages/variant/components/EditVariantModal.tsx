import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  Row,
  Col,
  Form,
  Button,
  Spinner,
  TabContainer,
  Nav,
  NavItem,
  TabContent,
  TabPane,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { updateVariant } from "@/api/adminApi";

interface Variant {
  id: string;
  name: string;
  comments?: string;
  last_updated?: string;
}

interface EditVariantModalProps {
  variant: Variant | null;
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
}

interface EditVariantPayload {
  name?: string;
  comments?: string;
}

const EditVariantModal: React.FC<EditVariantModalProps> = ({
  variant,
  show,
  onHide,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditVariantPayload>({
    defaultValues: { name: "", comments: "" }
  });

  useEffect(() => {
    if (show && variant) {
      reset({ name: "", comments: "" }); // Always clear inputs on open
      setActiveTab("general");
    }
  }, [show, variant, reset]);

  const buildPayload = (data: EditVariantPayload) => {
    const payload: EditVariantPayload = {};
    if (data.name && data.name.trim()) {
      payload.name = data.name.trim();
    } else if (variant?.name) {
      payload.name = variant.name;
    }
    // Only update 'name' field as per your requirement
    return payload;
  };

  const onSubmit = async (data: EditVariantPayload) => {
    if (!variant) return;

    const payload = buildPayload(data);

    if (!payload.name) {
      showErrorToast("No changes", "Please enter a new variant name.");
      return;
    }

    setLoading(true);
    try {
      await updateVariant(variant.id, payload);
      showSuccessToast("Success", "Variant updated successfully!");
      onSuccess();
    } catch (err) {
      showErrorToast('Error', err?.response?.data?.message || 'Failed to update category.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="xl">
      <ModalHeader closeButton>
        <h5>Edit Variant</h5>
      </ModalHeader>
      <ModalBody>
        <TabContainer activeKey={activeTab} onSelect={setActiveTab}>
          <Row>
            <Col sm={3}>
              <Nav variant="pills" className="flex-column">
                <NavItem>
                  <Nav.Link eventKey="general">
                    <IconifyIcon icon="tabler:settings" /> General
                  </Nav.Link>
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
                          <Form.Control type="text" value={variant?.name || ""} readOnly />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>New Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter new variant name"
                            {...register("name", { required: "Variant name is required" })}
                            isInvalid={!!errors.name}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.name?.message}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                    {/* Optional comments field if you want */}
                    {/* <Row className="mb-3">
                      <Col>
                        <Form.Group>
                          <Form.Label>Comments</Form.Label>
                          <Form.Control as="textarea" rows={3} {...register("comments")} />
                        </Form.Group>
                      </Col>
                    </Row> */}
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading && <Spinner animation="border" size="sm" className="me-2" />}
                      Save Changes
                    </Button>
                  </Form>
                </TabPane>
                {/* No activation tab as per your spec, can add dummy if needed*/}
              </TabContent>
            </Col>
          </Row>
        </TabContainer>
      </ModalBody>
    </Modal>
  );
};

export default EditVariantModal;
