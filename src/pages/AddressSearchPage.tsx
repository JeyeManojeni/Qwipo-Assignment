mport React, { useState, useEffect } from 'react';
import { Search, MapPin, User, RotateCcw } from 'lucide-react';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { useNotification } from '../context/NotificationContext';
import axios from 'axios';

interface SearchResult {
  id: number;
  customer_id: number;
  address_details: string;
  city: string;
  state: string;
  pin_code: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  created_at: string;
}

export const AddressSearchPage: React.FC = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    city: '',
    state: '',
    pin_code: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { showNotification } = useNotification();

  const searchAddresses = async () => {
    if (!searchParams.city && !searchParams.state && !searchParams.pin_code) {
      setResults([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }

    try {
      setLoading(true);
      const params = new URLSearchParams({
        ...searchParams,
        page: currentPage.toString(),
        limit: '10'
      });

      // Remove empty params
      Object.keys(searchParams).forEach(key => {
        if (!searchParams[key as keyof typeof searchParams]) {
          params.delete(key);
        }
      });

      const response = await axios.get(`http://localhost:5000/api/addresses/search?${params}`);
      setResults(response.data.data);
      setTotalPages(response.data.pagination.totalPages);
      setTotal(response.data.pagination.total);
    } catch (error) {
      console.error('Error searching addresses:', error);
      showNotification('Failed to search addresses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      searchAddresses();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchParams, currentPage]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchParams({ city: '', state: '', pin_code: '' });
    setCurrentPage(1);
    setResults([]);
    setTotal(0);
    setTotalPages(1);
  };

  const hasSearchParams = searchParams.city || searchParams.state || searchParams.pin_code;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Address Search</h1>
        <p className="text-gray-600">Search for customers by their address information</p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Search className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={searchParams.city}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter city name"
            />
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
              State
            </label>
            <input
              type="text"
              id="state"
              name="state"
              value={searchParams.state}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter state name"
            />
          </div>

          <div>
            <label htmlFor="pin_code" className="block text-sm font-medium text-gray-700 mb-1">
              Pin Code
            </label>
            <input
              type="text"
              id="pin_code"
              name="pin_code"
              value={searchParams.pin_code}
              onChange={handleInputChange}
              maxLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter pin code"
            />
          </div>
        </div>

        <div className="flex justify-between items-center mt-4">
          <button
            onClick={clearFilters}
            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear Filters</span>
          </button>
          
          <div className="text-sm text-gray-600">
            {total > 0 ? `Found ${total} address${total !== 1 ? 'es' : ''}` : ''}
          </div>
        </div>
      </div>

      {/* Search Results */}
      {loading ? (
        <LoadingSpinner />
      ) : !hasSearchParams ? (
        <div className="text-center py-12">
          <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Start Your Search</h3>
          <p className="text-gray-600">Enter a city, state, or pin code to find matching addresses</p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses found</h3>
          <p className="text-gray-600">Try adjusting your search criteria</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {results.map(result => (
              <div key={`${result.customer_id}-${result.id}`} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-3">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-semibold text-gray-900">
                        {result.first_name} {result.last_name}
                      </span>
                      <span className="text-gray-500">•</span>
                      <span className="text-sm text-gray-600">{result.phone_number}</span>
                    </div>
                    
                    <div className="flex items-start space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                      <div className="text-sm text-gray-600">
                        <p className="font-medium">{result.address_details}</p>
                        <p>{result.city}, {result.state} - {result.pin_code}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <a
                      href={`/customers/${result.customer_id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                    >
                      View Customer
                    </a>
                  </div>
                </div>
              </div>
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