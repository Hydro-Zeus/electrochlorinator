import { exportCategory, fetchAllCategories } from '@/api/adminApi';
import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';

const Categories = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  onEdit,
  setLastUpdated
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
  onEdit: any,
  setLastUpdated: (date: string | null) => void;
}) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const { getEntityStats, fetchAllEntity } = useAuth();
  const getCategories = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllCategories(page, perPage);
      const fetched = res?.data?.categories || [];
      setCategories(fetched);
      setPagination({
        ...res.data.pagination,
        currentCount: fetched.length,
      });
      setLastUpdated(res.data.last_updated_on || null);
    } catch (err) {
      console.error('Fetch Categories Error:', err);
      setCategories([]);
      setPagination({
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        perPage,
        currentCount: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories(currentPage);
    fetchAllEntity()
  }, [currentPage, perPage, refreshTrigger]);

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!categories.length) {
    return (
      <div className="text-center my-5">
        <p className="text-muted">No Categories Found</p>
      </div>
    );
  }

  const exportCategoryExcel = async () => {
    try {
      const response = await exportCategory();
      const contentDisposition = response.headers["content-disposition"];
      let filename = "category_data.xlsx";

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccessToast("Success", "Category data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export Category data."
      );
    }
  };


  return (
    <Row>
      <Col lg={12}>
        <Card>
          <Card.Body>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 p-3">
              <div>
                <h4 className="header-title">Categories List ({getEntityStats?.totalCategory})</h4>
                <p>Track and manage all categories in real time</p>
              </div>
              <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                <div>
                  <input type="search" className="form-control" placeholder='Search....' />
                </div>
              </div>
              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={exportCategoryExcel}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></button>
              </div>
            </div>

            <Row className="g-4">
              {categories.map((item: any) => (
                <Col key={item._id} sm={6} md={4} lg={3}>
                  <Card
                    className="border-0 shadow-sm rounded-4 h-100 category-card hover-scale transition categoryCard">
                    <Card.Body className="d-flex flex-column text-center justify-content-between">
                      <div className="mb-3 text-white fs-1">
                        <div className="d-flex justify-content-between">
                          <IconifyIcon icon="carbon:category" />
                          <button
                            type="button"
                            className="btn text-white btn-sm fs-3"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(item);
                            }}>
                            <IconifyIcon icon="mdi:pencil" />
                          </button>
                        </div>
                      </div>
                      <h5 className="fw-semibold my-2 fs-2" onClick={() => navigate(`/apps/categories/${item.id}`)}>{item.name}</h5>
                      <div className='d-flex justify-content-between'>
                        <div className='text-start'>
                          <h5 className='fs-3'>{item?.total_sub_category ? item?.total_sub_category : "-"}</h5>
                          <p className='mb-0'>sub categories</p>
                        </div>
                        <div onClick={() => navigate(`/apps/devices?category_id=${item.id}`)}>
                          <h5 className='fs-3'>{item?.total_device ? item?.total_device : "-"}</h5>
                          <p className='mb-0'>Devices</p>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default Categories;
