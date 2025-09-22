import { useState } from 'react';
import { Col, Pagination, Row } from 'react-bootstrap';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import Head from './components/Head';
import Variants from './components/Variants';
import EditVariantModal from './components/EditVariantModal';

const VariantPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
    currentCount: 0,
  });

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [lastUpdatedOn, setLastUpdatedOn] = useState<string | null>(null);
  const [variantData, setVariantData] = useState<any>(null);

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: page }));
    }
  };

  const showPagination = pagination.totalPages > 1;

  const refreshVariants = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const openEdit = (variant) => {
    setSelectedVariant(variant);
    setEditModalOpen(true);
  };

  return (
    <>
      <PageBreadcrumb title="Variant" />
      <Head lastUpdated={lastUpdatedOn} onCreated={refreshVariants} variantData={variantData}/>
      <Variants
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setLastUpdated={setLastUpdatedOn}
        setPagination={setPagination}
        refreshTrigger={refreshTrigger}
        onEdit={openEdit}
        setVariantData={setVariantData}
      />
      {pagination.totalItems > 0 && (
        <Row className="align-items-center mt-3">
          <Col sm={6}>
            <p className="fs-14 m-0 text-body text-muted">
              Showing{' '}
              <span className="text-body fw-semibold">{pagination.currentCount}</span> of{' '}
              <span className="text-body fw-semibold">{pagination.totalItems}</span> Variants
            </p>
          </Col>
          <Col sm={6}>
            {showPagination && (
              <div className="float-sm-end">
                <Pagination className="pagination-boxed mb-sm-0">
                  <Pagination.Item
                    disabled={pagination.currentPage === 1}
                    onClick={() => handlePageClick(pagination.currentPage - 1)}
                  >
                    <IconifyIcon icon="tabler:chevron-left" />
                  </Pagination.Item>
                  {[...Array(pagination.totalPages)].map((_, index) => (
                    <Pagination.Item
                      key={index}
                      active={pagination.currentPage === index + 1}
                      onClick={() => handlePageClick(index + 1)}
                    >
                      {index + 1}
                    </Pagination.Item>
                  ))}
                  <Pagination.Item
                    disabled={pagination.currentPage === pagination.totalPages}
                    onClick={() => handlePageClick(pagination.currentPage + 1)}
                  >
                    <IconifyIcon icon="tabler:chevron-right" />
                  </Pagination.Item>
                </Pagination>
              </div>
            )}
          </Col>
        </Row>
      )}

      <EditVariantModal
        show={editModalOpen}
        onHide={() => setEditModalOpen(false)}
        variant={selectedVariant}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedVariant(null);
          setRefreshTrigger(prev => prev + 1);
        }}
      />
    </>
  );
};

export default VariantPage;
