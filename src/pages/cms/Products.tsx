import DataTable from "../../components/base/DataTable";
import ConfirmModal from "../../components/base/ConfirmModal";
import BaseInputField from "../../components/base/BaseInputField";
import CmsPageHeader from "../../components/base/CmsPageHeader";
import ProductModal from "../../components/cms/products/ProductModal";
import StockModal from "../../components/cms/products/StockModal";
import { useProductsPage } from "../../hooks/useProductsPage";
import { useProductColumns } from "../../hooks/useProductColumns";
import { useStorefrontDataStore } from "../../store/storefrontDataStore";

export default function CmsProducts() {
  const { collections } = useStorefrontDataStore()
  const {
    products,
    total,
    loading,
    page,
    pageSize,
    search,
    setPage,
    setSearch,
    modal,
    setModal,
    deleteTarget,
    setDeleteTarget,
    stockTarget,
    setStockTarget,
    savingAction,
    removeAction,
    adjustStockAction,
    handleSave,
    handleDelete,
    handleAdjustStock,
    columnActions,
  } = useProductsPage();

  const columns = useProductColumns(columnActions);

  return (
    <div className="min-h-screen bg-washi">
      <CmsPageHeader
        badge="CMS · Products"
        title="สินค้าทั้งหมด"
        action={{
          label: "เพิ่มสินค้า",
          icon: "ti-plus",
          onClick: () => setModal("add"),
        }}
      />

      {/* ── Table ── */}
      <div className="px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <div className="w-[280px]">
            <BaseInputField
              field={{
                key: "search",
                prefixIcon: "ti-search",
                placeholder: "ค้นหาสินค้า...",
              }}
              value={search}
              onChange={setSearch}
            />
          </div>
          <p className="text-xs text-ink-muted">ทั้งหมด {total} รายการ</p>
        </div>

        <DataTable
          columns={columns}
          data={products}
          rowKey={(p) => p._id}
          loading={loading}
          emptyText="ยังไม่มีสินค้า"
          page={page}
          total={total}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* ── Modals ── */}
      {modal && (
        <ProductModal
          mode={modal === "add" ? "add" : "edit"}
          product={modal === "add" ? null : modal}
          saving={savingAction.loading}
          saveError={savingAction.error}
          availableCollections={collections}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {stockTarget && (
        <StockModal
          product={stockTarget}
          saving={adjustStockAction.loading}
          onAdjust={handleAdjustStock}
          onClose={() => setStockTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="ลบสินค้า"
          message={`ต้องการลบ "${deleteTarget.name}" ใช่หรือไม่?`}
          confirmLabel="ลบ"
          variant="danger"
          loading={removeAction.loading}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
