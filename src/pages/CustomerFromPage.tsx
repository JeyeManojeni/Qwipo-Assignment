import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerForm } from '../components/CustomerForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import axios from 'axios';

interface CustomerFormData {
  first_name: string;
  last_name: string;
  phone_number: string;
}

export const CustomerFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<CustomerFormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const { showNotification } = useNotification();
  
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit && id) {
      fetchCustomer();
    }
  }, [id, isEdit]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/customers/${id}`);
      setCustomer(response.data.data);
    } catch (error) {
      console.error('Error fetching customer:', error);
      showNotification('Failed to fetch customer data', 'error');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData: CustomerFormData) => {
    try {
      setFormLoading(true);
      
      if (isEdit && id) {
        await axios.put(`http://localhost:5000/api/customers/${id}`, formData);
        showNotification('Customer updated successfully', 'success');
      } else {
        const response = await axios.post('http://localhost:5000/api/customers', formData);
        showNotification('Customer created successfully', 'success');
        navigate(`/customers/${response.data.data.id}`);
        return;
      }
      
      navigate(`/customers/${id}`);
    } catch (error: any) {
      console.error('Error saving customer:', error);
      showNotification(error.response?.data?.error || 'Failed to save customer', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  if (isEdit && loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit ? 'Edit Customer' : 'Add New Customer'}
        </h1>
        <p className="text-gray-600">
          {isEdit ? 'Update customer information' : 'Create a new customer record'}
        </p>
      </div>

      <CustomerForm
        initialData={customer || undefined}
        onSubmit={handleSubmit}
        isLoading={formLoading}
        isEdit={isEdit}
      />
    </div>
  );
};