
import { useEffect, useState } from 'react';
import { API } from '../api/axios';
import Pagination from '../components/Pagination';

const INITIAL_PAGINATION = {
  totalItems: 0,
  totalPages: 0,
  currentPage: 1,
  limit: 10,
  hasNextPage: false,
  hasPrevPage: false,
};

const getErrorMessage = (err, fallback) => {
  return err.response?.data?.message || err.message || fallback;
};

export default function AdminDashboardPage() {

  // ==========================================
  // 1. STATES
  // ==========================================

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  const [page, setPage] = useState(1);

  // Search
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  // Loading states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Track individual row operations
  const [updatingIds, setUpdatingIds] = useState(() => new Set());
  const [deletingIds, setDeletingIds] = useState(() => new Set());


  // ==========================================
  // 2. DEBOUNCED SEARCH
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmedSearch = searchInput.trim();

      setSearchQuery((previous) => {
        if (previous !== trimmedSearch) {
          setPage(1);
          return trimmedSearch;
        }

        return previous;
      });
    }, 300);

    return () => clearTimeout(timer);

  }, [searchInput]);


  // ==========================================
  // 3. FETCH FEEDBACK
  // ==========================================

  useEffect(() => {

    const controller = new AbortController();

    const fetchFeedbacks = async () => {

      setLoading(true);
      setError('');

      try {

        const response = await API.admin.getAllFeedback(
          {
            page,
            limit: 10,
            search: searchQuery || undefined,
            status: statusFilter,
            sort,
          },
          {
            signal: controller.signal,
          }
        );

        const data = response.data;

        // Validate API response
        if (!Array.isArray(data.data) || !data.pagination) {
          throw new Error('Invalid feedback response from server');
        }

        // Handle page correction from backend
        if (data.pagination.currentPage !== page) {
          setPage(data.pagination.currentPage);
          return;
        }

        setItems(data.data);
        setPagination(data.pagination);

      } catch (err) {

        // Ignore cancelled requests
        if (err.code === 'ERR_CANCELED') return;

        setError(
          getErrorMessage(err, 'Failed to load feedback submissions')
        );

        setItems([]);

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchFeedbacks();

    return () => {
      controller.abort();
    };

  }, [page, searchQuery, statusFilter, sort]);


  // ==========================================
  // 4. SEARCH HANDLER
  // ==========================================

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    const trimmedSearch = searchInput.trim();

    setSearchQuery(trimmedSearch);
    setPage(1);
  };


  // ==========================================
  // 5. FILTER HANDLERS
  // ==========================================

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSort(e.target.value);
    setPage(1);
  };


  // ==========================================
  // 6. RESET FILTERS
  // ==========================================

  const handleReset = () => {

    setSearchInput('');
    setSearchQuery('');
    setStatusFilter('all');
    setSort('newest');
    setPage(1);

    setError('');
  };


  // ==========================================
  // 7. UPDATE FEEDBACK STATUS
  // ==========================================

  const handleRowStatusUpdate = async (id, newStatus) => {

    const currentItem = items.find((item) => item._id === id);

    if (!currentItem || currentItem.status === newStatus || updatingIds.has(id)) {
      return;
    }

    setError('');

    setUpdatingIds((previous) => new Set(previous).add(id));

    try {

      const response = await API.admin.updateFeedbackStatus(id, newStatus);

      // Update only the affected row.
      // No need to fetch the entire table again.
      setItems((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, ...response.data.data }
            : item
        )
      );

    } catch (err) {

      setError(
        getErrorMessage(err, 'Failed to update feedback status')
      );

    } finally {

      setUpdatingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
    }
  };


  // ==========================================
  // 8. DELETE FEEDBACK
  // ==========================================

  const handleDelete = async (id) => {

    if (deletingIds.has(id)) return;

    const item = items.find((feedback) => feedback._id === id);

    if (!item) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete feedback from ${item.name}?`
    );

    if (!confirmed) return;

    setError('');

    setDeletingIds((previous) => new Set(previous).add(id));

    try {

      await API.admin.deleteFeedback(id);

      // Remove deleted item locally
      setItems((previous) =>
        previous.filter((feedback) => feedback._id !== id)
      );

      // Update total count
      setPagination((previous) => {

        const totalItems = Math.max(0, previous.totalItems - 1);

        const totalPages = Math.ceil(totalItems / previous.limit);

        return {
          ...previous,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        };
      });

      // If last item on current page was deleted,
      // go to the previous page.
      if (items.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

    } catch (err) {

      setError(
        getErrorMessage(err, 'Failed to delete feedback')
      );

    } finally {

      setDeletingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
    }
  };


  // ==========================================
  // 9. FORMAT DATE
  // ==========================================

  const formatDate = (date) => {

    if (!date) return 'N/A';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return 'Invalid date';

    return parsedDate.toLocaleString();
  };


  // ==========================================
  // 10. UI
  // ==========================================

  return (

    <main className="admin-dashboard">

      <header className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Manage and review user feedback submissions.</p>
      </header>


      {/* Search and Filters */}

      <form
        onSubmit={handleSearchSubmit}
        className="row"
        style={{
          maxWidth: '100%',
          flexDirection: 'row',
          marginBottom: '12px',
        }}
      >

        <input
          type="search"
          placeholder="Search by name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search feedback by name"
        />

        <button type="submit">
          Search
        </button>


        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={handleStatusFilterChange}
        >
          <option value="all">Status: All</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>


        <select
          aria-label="Sort feedback"
          value={sort}
          onChange={handleSortChange}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name_asc">Name: A to Z</option>
          <option value="name_desc">Name: Z to A</option>
        </select>


        <button
          type="button"
          onClick={handleReset}
          disabled={
            !searchInput &&
            !searchQuery &&
            statusFilter === 'all' &&
            sort === 'newest'
          }
        >
          Reset
        </button>

      </form>


      {/* Error Message */}

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}


      {/* Dashboard Summary */}

      <div className="dashboard-summary">
        <p>
          Total Feedback: <strong>{pagination.totalItems}</strong>
        </p>

        <p>
          Current Page: <strong>{page}</strong>
        </p>
      </div>


      {/* Loading State */}

      {loading ? (

        <p role="status">Loading feedback submissions...</p>

      ) : items.length === 0 ? (

        <p>No feedback applications found.</p>

      ) : (

        /* Feedback Table */

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Email</th>
                <th>Feedback</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {items.map((item, index) => {

                const isUpdating = updatingIds.has(item._id);
                const isDeleting = deletingIds.has(item._id);

                return (

                  <tr key={item._id}>

                    <td>
                      {(pagination.currentPage - 1) *
                        pagination.limit + index + 1}
                    </td>

                    <td>{item.name}</td>

                    <td>{item.age}</td>

                    <td>{item.gender}</td>

                    <td>{item.email}</td>

                    <td>{item.feedback}</td>

                    <td>{formatDate(item.createdAt)}</td>

                    <td>

                      <select
                        aria-label={`Status for ${item.name}`}
                        value={item.status}
                        disabled={isUpdating || isDeleting}
                        onChange={(e) =>
                          handleRowStatusUpdate(
                            item._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>

                      {isUpdating && (
                        <small> Updating...</small>
                      )}

                    </td>

                    <td>

                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        disabled={isDeleting || isUpdating}
                      >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                      </button>

                    </td>

                  </tr>

                );
              })}

            </tbody>

          </table>

        </div>

      )}


      {/* Pagination */}

      {!loading && pagination.totalPages > 1 && (

        <Pagination
          pagination={pagination}
          onPageChange={setPage}
        />

      )}

    </main>
  );
}
