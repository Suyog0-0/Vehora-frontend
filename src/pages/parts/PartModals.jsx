import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, ErrorMsg } from '../../components/ui';

const schema = z.object({
  name:          z.string().min(2, 'Required'),
  category:      z.string().min(2, 'Required'),
  price:         z.coerce.number().positive('Must be positive'),
  stockQuantity: z.coerce.number().int().min(0, 'Cannot be negative'),
  description:   z.string().optional(),
});

const PartForm = ({ id, defaultValues, onSubmit, serverError, focusStock = false }) => {
  const { register, handleSubmit, formState: { errors }, setFocus } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  useEffect(() => {
    if (focusStock) {
      // Small delay to ensure modal is mounted before focusing
      const t = setTimeout(() => setFocus('stockQuantity'), 80);
      return () => clearTimeout(t);
    }
  }, [focusStock, setFocus]);

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Part Name" error={errors.name?.message}>
          <Input {...register('name')} placeholder="e.g. Brake Pad" error={errors.name} />
        </Field>
        <Field label="Category" error={errors.category?.message}>
          <Input {...register('category')} placeholder="e.g. Braking Systems" error={errors.category} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (Rs.)" error={errors.price?.message}>
          <Input {...register('price')} type="number" step="0.01" placeholder="0.00" error={errors.price} />
        </Field>
        <Field label="Stock Quantity" error={errors.stockQuantity?.message}>
          <Input {...register('stockQuantity')} type="number" placeholder="0" error={errors.stockQuantity} />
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

export const EditPartModal = ({ part, onClose, onSubmit, isPending, serverError, focusStock = false }) => (
  <Modal
    title={focusStock ? 'Restock Part' : 'Edit Part'}
    subtitle={focusStock ? 'Update the stock quantity for this part.' : 'Update the details for this inventory item.'}
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="part-form" disabled={isPending}>
          {isPending ? 'Saving…' : focusStock ? 'Update Stock' : 'Save Changes'}
        </Button>
      </>
    }
  >
    <PartForm
      id="part-form"
      defaultValues={part}
      onSubmit={onSubmit}
      serverError={serverError}
      focusStock={focusStock}
    />
  </Modal>
);