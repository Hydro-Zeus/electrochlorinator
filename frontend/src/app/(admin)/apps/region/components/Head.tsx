import { createRegion } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { CreateRegionPayload } from '@/types/api-types';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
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
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

const Head = ({ onCreated, title,lastUpdated }: { onCreated: () => void, title?: string,lastUpdated: string }) => {
  const { isTrue: signUpModal, toggle: toggleSignUp } = useToggle()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<CreateRegionPayload>();

  const onSubmit = async (data: CreateRegionPayload) => {
    setIsLoading(true)

    try {
      const res = await createRegion(data);
      showSuccessToast("Region Created", res.message || "Your Region was created successfully.");
      toggleSignUp()
      reset()
      onCreated();
    } catch (error) {
      console.log("error in creating location", error);
      showErrorToast('Submission Failed', error?.response?.data?.message)
    } finally {
      setIsLoading(false)
    }
  };

  const { userPermissions } = useAuth();

  const canCreateRegion = userPermissions.includes('all') || userPermissions.includes('add_region')

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon='tabler:world' className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <h3 className='mb-0 fs-4'>Regions</h3>
              </div>
              {
                canCreateRegion && (
                  <Button variant="primary" className="btn mb-sm-0 mb-2" onClick={toggleSignUp}>
                    <IconifyIcon icon='tabler:plus' className="fs-20 me-2" /> Add Region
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
                    icon="tabler:world"
                    className="fs-1 regionIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Regions</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}</h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      {
        canCreateRegion && (
          <Modal show={signUpModal} onHide={toggleSignUp} size="xl">
            <ModalHeader closeButton>
              <h4 className="modal-title">Add Region</h4>
            </ModalHeader>
            <ModalBody>
              <div className='text-center mb-4'>
                <h3>Create New Region</h3>
                <p>Enter details to create a new region</p>
              </div>

              <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
                <Row className="mb-3">
                  {/* Row 1: Choose device ID, Choose Organization, Choose Facility */}
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Enter Region Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter Region name"
                        {...register('name', { required: 'Region name is required' })}
                        className={errors.name ? 'is-invalid rounded' : 'rounded'} // Added rounded class
                      />
                      {errors.name && <small className="text-danger">{errors.name.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mb-3">
                  {/* Row 1: Choose device ID, Choose Organization, Choose Facility */}
                  <Col md={9}>
                    <Form.Group>
                      <Form.Label>Add comments</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Comment"
                        {...register('comment', { required: false })}
                      />
                      {errors.comment && <small className="text-danger">{errors.comment.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>


                <div className="text-center mt-4">
                  <Button variant="primary" type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Creating...
                      </>
                    ) : (
                      'Create Region'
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