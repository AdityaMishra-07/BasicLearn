export default function Pagination({ pagination, onPageChange }) {
    const { currentPage, totalPages, totalItems, limit, hasPrevPage, hasNextPage } = pagination;

    if (totalItems === 0) {
        return null;
    }

    const startItem = (currentPage - 1) * limit + 1;
    const endItem = Math.min(currentPage * limit, totalItems);
    const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

    return (
        <div className="row" style={{ justifyContent: 'space-between', marginTop: '12px' }}>
            <span>
                Showing {startItem}–{endItem} of {totalItems} (Page {currentPage} of {totalPages})
            </span>

            <div className="row">
                <button
                    type="button"
                    disabled={!hasPrevPage}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    Prev
                </button>

                {pages.map((pageNumber) => (
                    <button
                        key={pageNumber}
                        type="button"
                        disabled={pageNumber === currentPage}
                        aria-current={pageNumber === currentPage ? 'page' : undefined}
                        onClick={() => onPageChange(pageNumber)}
                    >
                        {pageNumber}
                    </button>
                ))}

                <button
                    type="button"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
}
