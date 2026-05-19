import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PackagePlus } from 'lucide-react';
import { Modal, Button, Field, Input, ErrorMsg } from '../../components/ui';

const schema = z.object({
  name:          z.string().min(2, 'Required'),
  category:      z.string().min(2, 'Required'),
  price:         z.coerce.number().positive('Must be positive'),
  stockQuantity: z.coerce.number().int().min(0, 'Cannot be negative'),
  description:   z.string().optional(),
});

const PartForm = ({ id, defaultValues, onSubmit, serverError, focusStock = false, isDefaultPart = false }) => {
  const sanitizedDefaults = {
    name: defaultValues?.name || '',
    category: defaultValues?.category || '',
    price: defaultValues?.price ?? 0,
    stockQuantity: defaultValues?.stockQuantity ?? 0,
    description: defaultValues?.description || '',
  };

  const { register, handleSubmit, formState: { errors }, setFocus } = useForm({
    resolver: zodResolver(schema),
    defaultValues: sanitizedDefaults,
  });

  useEffect(() => {
    if (focusStock) {
      const t = setTimeout(() => setFocus('stockQuantity'), 80);
      return () => clearTimeout(t);
    }
  }, [focusStock, setFocus]);

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}

      {isDefaultPart && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-700">
          This is a system default part. Only stock quantity and price can be updated.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Part Name" error={errors.name?.message}>
          {isDefaultPart ? (
            <div className="w-full rounded-lg bg-slate-200 border-none px-4 py-3 text-sm text-slate-500 cursor-not-allowed">
              {defaultValues.name}
            </div>
          ) : (
            <Input {...register('name')} placeholder="e.g. Brake Pad" error={errors.name} />
          )}
          {isDefaultPart && <input type="hidden" {...register('name')} />}
        </Field>
        <Field label="Category" error={errors.category?.message}>
          {isDefaultPart ? (
            <div className="w-full rounded-lg bg-slate-200 border-none px-4 py-3 text-sm text-slate-500 cursor-not-allowed">
              {defaultValues.category}
            </div>
          ) : (
            <Input {...register('category')} placeholder="e.g. Braking Systems" error={errors.category} />
          )}
          {isDefaultPart && <input type="hidden" {...register('category')} />}
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (Rs.)" error={errors.price?.message}>
          <Input {...register('price')} type="number" step="0.01" placeholder="0.00" error={errors.price} defaultValue={sanitizedDefaults.price} />
        </Field>
        <Field label="Stock Quantity" error={errors.stockQuantity?.message}>
          <Input {...register('stockQuantity')} type="number" placeholder="0" error={errors.stockQuantity} defaultValue={sanitizedDefaults.stockQuantity} />
        </Field>
      </div>

      <Field label="Description (optional)">
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Brief description of this part…"
          className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
        />
      </Field>
    </form>
  );
};

export const CreatePartModal = ({ onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Add New Part"
    subtitle="Enter details for the new inventory item."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="part-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Add Part'}
        </Button>
      </>
    }
  >
    <PartForm
      id="part-form"
      defaultValues={{ stockQuantity: 0 }}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);

export const EditPartModal = ({ part, onClose, onSubmit, isPending, serverError, focusStock = false }) => {
  // For restock mode: dedicated UI with "add qty" approach
  const [addQty, setAddQty] = useState('');
  const [restockError, setRestockError] = useState('');

  if (focusStock) {
    const handleRestockSubmit = (e) => {
      e.preventDefault();
      setRestockError('');
      const qty = parseInt(addQty, 10);
      if (!addQty || isNaN(qty) || qty < 1) {
        setRestockError('Please enter a valid quantity (minimum 1).');
        return;
      }
      if (qty > 10000) {
        setRestockError('Quantity to add cannot exceed 10,000.');
        return;
      }
      const newTotal = part.stockQuantity + qty;
      onSubmit({
        name: part.name,
        category: part.category,
        price: part.price,
        stockQuantity: newTotal,
        description: part.description,
      });
    };

    return (
      <Modal
        title="Restock Part"
        subtitle={`Update stock level for: ${part.name}`}
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" form="restock-form" disabled={isPending}>
              {isPending ? 'Saving…' : 'Update Stock'}
            </Button>
          </>
        }
      >
        <form id="restock-form" onSubmit={handleRestockSubmit} className="space-y-5">
          {(serverError || restockError) && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
              {serverError || restockError}
            </div>
          )}

          {/* Part info card */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <PackagePlus size={20} className="text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#0b1c30] truncate">{part.name}</p>
              <p className="text-xs text-slate-400">{part.category} &middot; Rs. {Number(part.price).toFixed(2)}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-xs text-slate-500 font-medium">Current Stock</p>
              <p className={`text-2xl font-bold ${part.stockQuantity === 0 ? 'text-red-500' : part.stockQuantity < 10 ? 'text-yellow-500' : 'text-green-600'}`}>
                {part.stockQuantity}
              </p>
              <p className="text-xs text-slate-400">units</p>
            </div>
          </div>

          {/* Add quantity */}
          <Field label="Quantity to Add">
            <Input
              type="number"
              min="1"
              placeholder="e.g. 50"
              value={addQty}
              onChange={(e) => { setAddQty(e.target.value); setRestockError(''); }}
              autoFocus
            />
          </Field>

          {/* New total preview */}
          {addQty && !isNaN(parseInt(addQty, 10)) && parseInt(addQty, 10) >= 1 && (
            <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-indigo-700 font-medium">New Total Stock</span>
              <span className="text-lg font-bold text-indigo-700">
                {part.stockQuantity + parseInt(addQty, 10)} units
              </span>
            </div>
          )}
        </form>
      </Modal>
    );
  }

  return (
    <Modal
      title="Edit Part"
      subtitle="Update the details for this inventory item."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="part-form" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <PartForm
        id="part-form"
        defaultValues={part}
        onSubmit={onSubmit}
        serverError={serverError}
        isDefaultPart={part.name === 'Default Part'}
      />
    </Modal>
  );
};