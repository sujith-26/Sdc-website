import { HiCog } from 'react-icons/hi';

export default function MaintenanceScreen({ message }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 text-white px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-6">
          <HiCog className="w-10 h-10 text-accent animate-spin" style={{ animationDuration: '3s' }} />
        </div>
        <h1 className="text-3xl font-bold mb-3">Under Maintenance</h1>
        <p className="text-gray-400 text-lg leading-relaxed">
          {message || 'We are currently undergoing maintenance. Please check back soon.'}
        </p>
      </div>
    </div>
  );
}
