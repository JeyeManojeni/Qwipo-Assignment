import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, RotateCcw, SortAsc, SortDesc } from 'lucide-react';
import { CustomerCard } from '../components/CustomerCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { useNotification } from '../context/NotificationContext';
import axios from 'axios';

interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  address_count: number;
  created_at: string;
}

export const CustomerListPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { showNotification } = useNotification();

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search,
        sortBy,
        sortOrder,
        page: currentPage.toString(),
        limit: '9'
      });

      const response = await axios.get(`http://localhost:5000/api/customers?${params}`);
      setCustomers(response.data.data);
      setTotalPages(response.data.pagination.totalPages);
      setTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching customers:', error);
      showNotification('Failed to fetch customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, sortBy, sortOrder, currentPage]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (newSortBy: string) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(newSortBy);
      setSortOrder('ASC');
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setSortBy('id');
    setSortOrder('ASC');
    setCurrentPage(1);
  };

  const handleDeleteCustomer = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this customer? This will also delete all associated addresses.')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/customers/${id}`);
      showNotification('Customer deleted successfully', 'success');
      fetchCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
      showNotification('Failed to delete customer', 'error');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortBy !== column) return null;
    return sortOrder === 'ASC' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600">Manage your customer database</p>
        </div>
        
        <Link
          to="/customers/new"
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => handleSortChange('first_name')}
              className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                sortBy === 'first_name' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>Name</span>
              {getSortIcon('first_name')}
            </button>
            
            <button
              onClick={() => handleSortChange('created_at')}
              className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                sortBy === 'created_at' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>Date</span>
              {getSortIcon('created_at')}
            </button>
            
            <button
              onClick={clearFilters}
              className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>
        
        <div className="mt-2 text-sm text-gray-600">
          {total > 0 ? `Showing ${customers.length} of ${total} customers` : 'No customers found'}
        </div>
      </div>

      {/* Customer List */}
      {loading ? (
        <LoadingSpinner />
      ) : customers.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
          <p className="text-gray-600 mb-4">
            {search ? 'Try adjusting your search terms' : 'Get started by adding your first customer'}
          </p>
          <Link
            to="/customers/new"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customers.map(customer => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onDelete={handleDeleteCustomer}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};