// src/pages/Customers.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Building2, LayoutGrid, List, Plus, RefreshCw, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { customersRepository } from "@/repositories/customersRepository";
import CustomerCard from "@/components/customers/CustomerCard";
import CustomersTable from "@/components/customers/CustomersTable";
import CreateCustomerModal from "@/components/customers/CreateCustomerModal";
import CustomerDetailPanel from "@/components/customers/CustomerDetailPanel";

const VIEW_STORAGE_KEY = "dadson.customers.viewMode";

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function applyCustomerFilters(customers, search, status) {
  const q = normalizeText(search);

  return customers.filter((customer) => {
    const matchesSearch =
      !q ||
      normalizeText(customer.companyName).includes(q) ||
      normalizeText(customer.contactName).includes(q) ||
      normalizeText(customer.phone).includes(q) ||
      normalizeText(customer.email).includes(q) ||
      normalizeText(customer.city).includes(q) ||
      normalizeText(customer.state).includes(q);

    const matchesStatus =
      status === "all" ? true : normalizeText(customer.status) === status;

    return matchesSearch && matchesStatus;
  });
}

export default function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState(() => {
    const saved = window.localStorage.getItem(VIEW_STORAGE_KEY);
    return saved === "list" ? "list" : "cards";
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
  }, [viewMode]);

  useEffect(() => {
    setLoading(true);

    const unsubscribe = customersRepository.subscribeCustomers((rows) => {
      setCustomers(rows || []);
      setLoading(false);
    });

    return () => unsubscribe?.();
  }, [refreshKey]);

  const filteredCustomers = useMemo(() => {
    return applyCustomerFilters(customers, search, statusFilter);
  }, [customers, search, statusFilter]);

  const totals = useMemo(() => {
    return {
      total: customers.length,
      active: customers.filter((c) => normalizeText(c.status) === "active").length,
      inactive: customers.filter((c) => normalizeText(c.status) === "inactive").length,
      pending: customers.filter((c) => normalizeText(c.status) === "pending").length,
    };
  }, [customers]);

  function handleRefresh() {
    setRefreshKey((prev) => prev + 1);
  }

  function handleOpenCustomer(customer) {
    setSelectedCustomer(customer);
    setIsDetailOpen(true);
  }

  function handleCreateLoadFromCustomer(customerInfo) {
    setIsDetailOpen(false);
    navigate("/loads/new", {
      state: {
        prefillCustomerId: customerInfo?.customerId || "",
        prefillCustomerName: customerInfo?.customerName || "",
      },
    });
  }

  return (
    <div className="flex h-full w-full flex-col bg-[#f8fafc]">
      <div className="border-b bg-white px-4 py-4 md:px-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Customers
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {totals.total} total • {totals.active} active • {totals.inactive} inactive
                {totals.pending ? ` • ${totals.pending} pending` : ""}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleRefresh}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>

              <Button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                New Customer
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Company, contact, phone, email..."
                  className="pl-9"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-500"
              >
                <option value="all">All Customers</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 xl:justify-end">
              <div className="inline-flex overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-medium transition ${
                    viewMode === "cards"
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1 border-l px-3 py-2 text-xs font-medium transition ${
                    viewMode === "list"
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>

              <div className="text-xs text-slate-400">
                {filteredCustomers.length} customer
                {filteredCustomers.length === 1 ? "" : "s"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-4 py-4 md:px-6">
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
            <div className="rounded-full bg-slate-100 p-3">
              <Building2 className="h-6 w-6 text-slate-500" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No customers match your filters
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              Adjust your search or status filters, or create a new customer.
            </p>
            <Button className="mt-4 gap-2" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New Customer
            </Button>
          </div>
        ) : viewMode === "cards" ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
            {filteredCustomers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onOpen={handleOpenCustomer}
              />
            ))}
          </div>
        ) : (
          <CustomersTable
            customers={filteredCustomers}
            onOpen={handleOpenCustomer}
          />
        )}
      </div>

      <CreateCustomerModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      />

      <CustomerDetailPanel
        customer={selectedCustomer}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onCreateLoad={handleCreateLoadFromCustomer}
      />
    </div>
  );
}