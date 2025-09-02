

import React from 'react';
import { Link } from 'react-router-dom';
import { User, Phone, MapPin, Edit, Trash2 } from 'lucide-react';

interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  address_count: number;
  created_at: string;
}

interface CustomerCardProps {
  customer: Customer;
  onDelete: (id: number) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Link
            to={`/customers/${customer.id}`}
            className="block group"
          >
            <div className="flex items-center space-x-2 mb-2">
              <User className="h-5 w-5 text-gray-500" />
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                {customer.first_name} {customer.last_name}
              </h3>
            </div>
          </Link>
          
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>{customer.phone_number}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>
                {customer.address_count} address{customer.address_count !== 1 ? 'es' : ''}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2 ml-4">
          <Link
            to={`/customers/${customer.id}/edit`}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
          >
            <Edit className="h-4 w-4" />
          </Link>
          
          <button
            onClick={() => onDelete(customer.id)}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          Created: {new Date(customer.created_at).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
};