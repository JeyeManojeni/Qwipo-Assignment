import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Phone, MapPin, Plus, Edit } from 'lucide-react';
import { AddressCard } from '../components/AddressCard';
import { AddressForm } from '../components/AddressForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import axios from 'axios';

interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  created_at: string;
}

interface Address {
  id: number;
  address_details: string;
  city: string;
  state: string;
  pin_code: string;
  created_at: string;
}

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const { showNotification } = useNotification();

  const fetchCustomerData = async () => {
    try {
      setLoading(true);
      const [customerResponse, addressesResponse] = await Promise.all([
        axios.get(`http://localhost:5000/api/customers/${id}`),
        axios.get(`http://localhost:5000/api/customers/${id}/addresses`)
      ]);

      setCustomer(customerResponse.data.data);
      setAddresses(addressesResponse.data.data);
    } catch (error) {
      console.error('Error fetching customer data:', error);
      showNotification('Failed to fetch customer data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCustomerData();
    }
  }, [id]);

  const handleAddAddress = async (addressData: any) => {
    try {
      setFormLoading(true);
      await axios.post(`http://localhost:5000/api/customers/${id}/addresses`, addressData);
      showNotification('Address added successfully', 'success');
      setShowAddressForm(false);
      fetchCustomerData();
    } catch (error: any) {
      console.error('Error adding address:', error);
      showNotification(error.response?.data?.error || 'Failed to add address', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditAddress = async (addressData: any) => {
    if (!editingAddress) return;

    try {
      setFormLoading(true);
      await axios.put(`http://localhost:5000/api/addresses/${editingAddress.id}`, addressData);
      showNotification('Address updated successfully', 'success');
      setEditingAddress(null);
      fetchCustomerData();
    } catch (error: any) {
      console.error('Error updating address:', error);
      showNotification(error.response?.data?.error || 'Failed to update address', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/addresses/${addressId}`);
      showNotification('Address deleted successfully', 'success');
      fetchCustomerData();
    } catch (error) {
      console.error('Error deleting address:', error);
      showNotification('Failed to delete address', 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Customer Not Found</h2>
        <p className="text-gray-600 mb-4">The customer you're looking for doesn't exist.</p>
        <Link to="/customers" className="text-blue-600 hover:text-blue-700">
          Back to Customer List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/customers"
          className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Customers</span>
        </Link>
      </div>

      {/* Customer Info */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {customer.first_name} {customer.last_name}
              </h1>
              <p className="text-gray-600">Customer ID: {customer.id}</p>
            </div>
          </div>
          
          <Link
            to={`/customers/${customer.id}/edit`}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Edit className="h-4 w-4" />
            <span>Edit Customer</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Phone Number</p>
              <p className="font-medium">{customer.phone_number}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Total Addresses</p>
              <p className="font-medium">{addresses.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Addresses</h2>
            <button
              onClick={() => setShowAddressForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Address</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {showAddressForm && (
            <div className="mb-6">
              <AddressForm
                onSubmit={handleAddAddress}
                onCancel={() => setShowAddressForm(false)}
                isLoading={formLoading}
              />
            </div>
          )}

          {editingAddress && (
            <div className="mb-6">
              <AddressForm
                initialData={editingAddress}
                onSubmit={handleEditAddress}
                onCancel={() => setEditingAddress(null)}
                isLoading={formLoading}
                isEdit={true}
              />
            </div>
          )}

          {addresses.length === 0 ? (
            <div className="text-center py-8">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses yet</h3>
              <p className="text-gray-600 mb-4">Add the first address for this customer</p>
              <button
                onClick={() => setShowAddressForm(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors mx-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Add Address</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {addresses.map(address => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={setEditingAddress}
                  onDelete={handleDeleteAddress}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};