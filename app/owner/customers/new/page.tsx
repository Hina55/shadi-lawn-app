import Link from "next/link";
import { createCustomer } from "../actions";
import { CustomerForm } from "../customerForm";

export default function NewCustomerPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/owner/customers" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Customers
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Add Customer</h1>
      </div>

      <CustomerForm action={createCustomer} />
    </div>
  );
}
