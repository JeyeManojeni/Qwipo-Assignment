import React from 'react';
import { MapPin, Edit, Trash2 } from 'lucide-react';

interface Address {
  id: number;
  address_details: string;
  city: string;
  state: string;
  pin_code: string;
  created_at: string;
}

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (id: number) => void;
}

export const AddressCard: React.FC<AddressCardProps> = ({ address, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-900">Address #{address.id}</span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            <p className="font-medium">{address.address_details}</p>
            <p>{address.city}, {address.state} - {address.pin_code}</p>
          </div>
        </div>
        
        <div className="flex space-x-1 ml-4">
          <button
            onClick={() => onEdit(address)}
            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
          >
            <Edit className="h-3.5 w-3.5" />
          </button>
          
          <button
            onClick={() => onDelete(address.id)}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};