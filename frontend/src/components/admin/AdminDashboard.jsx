import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";
import AuthModal from "../auth/AuthModal.jsx";

const sections = ["Overview", "Materials", "Orders", "Users", "Messages"];

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [activeSection, setActiveSection] = useState("Overview");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const overview = await api.adminOverview();
      setData(overview);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.me()
      .then(({ user: currentUser }) => {
        if (!active) return;
        setUser(currentUser);
        if (currentUser.role === "admin") loadData();
        else {
          setError("Administrator access is required.");
          setIsLoading(false);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status !== 401) setError(requestError.message);
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadData]);

  const signIn = async (details) => {
    const result = await api.login(details);
    if (result.user.role !== "admin") {
      await api.logout();
      throw new Error("This account does not have administrator access.");
    }
    setUser(result.user);
    await loadData();
  };

  const handleCreateMaterial = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      const formData = new FormData(form);
      await api.createMaterial(formData);
      form.reset();
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleUploadPdf = async (slug, event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("pdf", file);
    try {
      await api.updateMaterial(slug, formData);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      input.value = "";
    }
  };

  const archiveMaterial = async (slug) => {
    try {
      await api.archiveMaterial(slug);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const toggleRole = async (account) => {
    try {
      await api.updateUserRole(account.id, account.role === "admin" ? "user" : "admin");
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="min-h-screen bg-brand-page px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <a className="text-sm font-bold text-brand-highlight hover:text-brand-dark" href="/">
          ← Back to storefront
        </a>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
              Gen AI Tech Solutions
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-brand-text">Admin dashboard</h1>
          </div>
          {user?.role === "admin" && (
            <p className="text-sm text-brand-muted">Signed in as {user.email}</p>
          )}
        </div>
        {error && (
          <p className="mt-5 rounded-xl border border-red-200 bg-white p-4 text-sm font-semibold text-brand-error" role="alert">
            {error}
          </p>
        )}
        {!user && !isLoading ? (
          <div className="mt-8 rounded-3xl border border-brand-border bg-white p-6 text-brand-muted shadow-sm">
            Sign in with an administrator account to manage the store.
            <AuthModal
              onClose={() => {
                window.location.assign("/");
              }}
              onSubmit={signIn}
            />
          </div>
        ) : user?.role === "admin" ? (
          <>
            <nav aria-label="Admin sections" className="mt-7 flex flex-wrap gap-2">
              {sections.map((section) => (
                <button
                  aria-pressed={activeSection === section}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${activeSection === section ? "bg-brand-gold text-brand-gold-text" : "bg-white text-brand-text hover:bg-brand-section"}`}
                  key={section}
                  onClick={() => setActiveSection(section)}
                  type="button"
                >
                  {section}
                </button>
              ))}
              <button
                className="ml-auto rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-bold text-brand-text hover:bg-brand-section"
                onClick={() => api.logout().then(() => window.location.assign("/"))}
                type="button"
              >
                Sign out
              </button>
            </nav>
            {isLoading ? (
              <p className="mt-8 text-brand-muted" role="status">Loading dashboard...</p>
            ) : data ? (
              <div className="mt-6">
                {activeSection === "Overview" && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.entries(data.counts).map(([label, count]) => (
                      <article className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm" key={label}>
                        <p className="text-sm capitalize text-brand-muted">{label.replace(/([A-Z])/g, " $1")}</p>
                        <p className="mt-2 text-3xl font-extrabold text-brand-text">{count}</p>
                      </article>
                    ))}
                  </div>
                )}
                {activeSection === "Materials" && (
                  <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
                    <form className="grid content-start gap-3 rounded-2xl border border-brand-border bg-white p-5" onSubmit={handleCreateMaterial}>
                      <h2 className="text-lg font-extrabold">Add study material</h2>
                      <input className="rounded-xl border border-brand-border px-3 py-2" name="slug" placeholder="material-slug" required />
                      <input className="rounded-xl border border-brand-border px-3 py-2" name="title" placeholder="Title" required />
                      <input className="rounded-xl border border-brand-border px-3 py-2" name="subtitle" placeholder="Subtitle" />
                      <textarea className="rounded-xl border border-brand-border px-3 py-2" name="description" placeholder="Description" rows="3" />
                      <div>
                        <input className="rounded-xl border border-brand-border px-3 py-2" min="0" name="price" placeholder="Price (₹)" step="0.01" type="number" />
                      </div>
                      <label className="grid gap-1 text-sm font-semibold text-brand-muted">
                        PDF file
                        <input accept="application/pdf,.pdf" className="text-sm" name="pdf" type="file" />
                      </label>
                      <button className="rounded-xl bg-brand-gold px-4 py-2.5 font-bold text-brand-gold-text hover:bg-brand-gold-hover" type="submit">
                        Add material
                      </button>
                    </form>
                    <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-brand-section text-brand-muted">
                          <tr><th className="p-3">Material</th><th className="p-3">Price</th><th className="p-3">PDF</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
                        </thead>
                        <tbody>
                          {data.materials.map((material) => (
                            <tr className="border-t border-brand-border" key={material.id}>
                              <td className="p-3 font-semibold">{material.title}</td>
                              <td className="p-3">{material.price == null ? "Coming soon" : material.price === 0 ? "Free" : `₹${material.price}`}</td>
                              <td className="p-3">{material.hasPdf ? "Uploaded" : "Missing"}</td>
                              <td className="p-3">{material.active === false ? "Archived" : "Active"}</td>
                              <td className="p-3">
                                <div className="flex items-center gap-3">
                                  <label className="cursor-pointer font-bold text-brand-highlight">
                                    {material.hasPdf ? "Replace PDF" : "Upload PDF"}
                                    <input accept="application/pdf,.pdf" className="sr-only" onChange={(event) => handleUploadPdf(material.id, event)} type="file" />
                                  </label>
                                  {material.active !== false && (
                                    <button className="font-bold text-brand-highlight" onClick={() => archiveMaterial(material.id)} type="button">Archive</button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {activeSection === "Orders" && (
                  <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead className="bg-brand-section text-brand-muted">
                        <tr><th className="p-3">Order</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Status</th></tr>
                      </thead>
                      <tbody>
                        {data.orders.map((order) => (
                          <tr className="border-t border-brand-border" key={order.id}>
                            <td className="p-3 font-mono text-xs">{order.id}</td>
                            <td className="p-3">{order.items.map((item) => `${item.title} × ${item.quantity}`).join(", ")}</td>
                            <td className="p-3">₹{order.total}</td>
                            <td className="p-3 capitalize">{order.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {activeSection === "Users" && (
                  <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-brand-section text-brand-muted">
                        <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Action</th></tr>
                      </thead>
                      <tbody>
                        {data.users.map((account) => (
                          <tr className="border-t border-brand-border" key={account.id}>
                            <td className="p-3">{account.name}</td><td className="p-3">{account.email}</td><td className="p-3 capitalize">{account.role}</td>
                            <td className="p-3"><button className="font-bold text-brand-highlight" onClick={() => toggleRole(account)} type="button">{account.role === "admin" ? "Make user" : "Make admin"}</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {activeSection === "Messages" && (
                  <div className="grid gap-3">
                    {data.contacts.map((contact) => (
                      <article className="rounded-2xl border border-brand-border bg-white p-5" key={contact.id}>
                        <p className="font-bold">{contact.name} <span className="font-normal text-brand-muted">({contact.email})</span></p>
                        <p className="mt-2 whitespace-pre-wrap text-brand-muted">{contact.message}</p>
                      </article>
                    ))}
                    {!data.contacts.length && <p className="text-brand-muted">No contact messages yet.</p>}
                  </div>
                )}
              </div>
            ) : null}
          </>
        ) : isLoading ? (
          <p className="mt-8 text-brand-muted" role="status">Checking administrator access...</p>
        ) : null}
      </div>
    </main>
  );
}

export default AdminDashboard;
