import { Input } from '../ui';

const SalesInvoiceFilters = ({ search, onSearchChange }) => (
  <div className="mb-5">
    <Input
      placeholder="Search by customer name or vehicle number…"
      value={search}
      onChange={(e) => onSearchChange(e.target.value)}
      className="max-w-sm"
    />
  </div>
);

export default SalesInvoiceFilters;