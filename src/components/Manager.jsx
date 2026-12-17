
import { useRef, useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useAuth0 } from "@auth0/auth0-react";
import { encryptPassword, decryptPassword } from "../utils/crypto";

const Manager = ({ vaultKey }) => {
  const dialog = useRef();
  const [visible, setVisible] = useState(false);
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  const [form, setform] = useState({ site: "", username: "", password: "" });
  const [passwords, setPasswords] = useState([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("added");
  const [status, setStatus] = useState("Loading vault…");
  const [saving, setSaving] = useState(false);

  const API_URL = "/api/passwords";

  useEffect(() => {
    let active = true;
    const loadPasswords = async () => {
      if (!isAuthenticated || !vaultKey) return;

      try {
        const token = await getAccessTokenSilently();

        const res = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || "Server error");
        }

        const data = await res.json();

        const decrypted = (data.result || []).map((item) => {
          let safePassword = "";

          try {
            safePassword = decryptPassword(item.password, vaultKey) || "";
          } catch {
            safePassword = "";
          }

          return {
            ...item,
            password: safePassword,
          };
        });

        if (active) {
          setPasswords(decrypted);
          setStatus("");
        }
      } catch {
        if (active) setStatus("Could not load vault. Refresh to retry.");
      }
    };

    loadPasswords();
    return () => { active = false; };
  }, [isAuthenticated, vaultKey, getAccessTokenSilently]);

  if (!vaultKey) {
    return (
      <div className="p-10 text-center text-xl font-bold"> Vault Locked</div>
    );
  }

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  const savePassword = async () => {
    if (
      form.site.trim().length > 0 &&
      form.username.trim().length > 0 &&
      form.password.length > 0
    ) {
      setSaving(true);
      try {
        const token = await getAccessTokenSilently();

        const encrypted = encryptPassword(form.password, vaultKey);

        // EDIT MODE
        if (form._id) {
          const res = await fetch(`${API_URL}/${form._id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              site: form.site,
              username: form.username,
              password: encrypted,
            }),
          });

          const text = await res.text();

          if (!res.ok) {
            console.error("Update error:", text);
            throw new Error(text);
          }

          const updated = JSON.parse(text);

          // IMPORTANT: decrypt again before putting in state
          const safeUpdated = {
            ...updated.result,
            password: decryptPassword(updated.result.password, vaultKey) || "",
          };

          setPasswords((prev) =>
            prev.map((p) => (p._id === form._id ? safeUpdated : p)),
          );

          toast.success("Password Updated ");
        }

        // ADD MODE
        else {
          const res = await fetch(API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              site: form.site,
              username: form.username,
              password: encrypted,
            }),
          });

          const text = await res.text();

          if (!res.ok) {
            console.error("Save error:", text);
            throw new Error(text);
          }

          const data = JSON.parse(text);

          const safeNew = {
            ...data.result,
            password: decryptPassword(data.result.password, vaultKey) || "",
          };

          setPasswords((prev) => [...prev, safeNew]);

          toast.success("Password Saved ");
        }

        dialog.current?.close();
        setSearch("");
        setform({ site: "", username: "", password: "" });
      } catch (err) {
        console.error(err);
        toast.error("Save failed");
      } finally {
        setSaving(false);
      }
    } else {
      toast.error("Invalid input!");
    }
  };

  // Delete
  const deletePassword = async (_id) => {
    if (!confirm("Are you sure?")) return;


    try {
      const token = await getAccessTokenSilently();

      const res = await fetch(`${API_URL}/${_id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error();

      // Remove from UI
      setPasswords((prev) => prev.filter((p) => p._id !== _id));

      toast.success("Password Deleted ", {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });
    } catch {
      toast.error("Delete failed");
    }
  };


  const rows = selectRows(passwords, search, sort);
  const openEditor = (entry = { site: "", username: "", password: "" }) => {
    setform(entry);
    setVisible(false);
    dialog.current.showModal();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 vault text-sm">
      <ToastContainer theme="dark" autoClose={1800} />
      <div className="flex items-center justify-between gap-2 mb-7">
        <div>
          <p className="accent uppercase tracking-widest text-xs font-bold">Personal vault</p>
          <h1 className="text-3xl font-bold tracking-tight mt-1">Logins {!status && <span className="muted text-xl">{passwords.length}</span>}</h1>
        </div>
        <button disabled={!!status} className="primary" onClick={() => openEditor()}>+ Add login</button>
      </div>
      <section className="paper overflow-hidden">
        <div className="flex flex-wrap gap-3 p-4 toolbar">
          <input className="field flex-1 min-w-0 basis-60" type="search" aria-label="Search logins" placeholder="Search website or username" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="field" aria-label="Sort logins" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="added">Newest first</option>
            <option value="modified">Recently modified</option>
            <option value="site">Website A–Z</option>
          </select>
        </div>
        {!rows.length && <p role="status" className="text-center py-14 muted">{status || (passwords.length ? "No matches. Try a different website or username." : "Add your first login to get started.")}</p>}
        {rows.map(item => {
          const url = website(item.site);
          return (
            <article key={item._id} className="grid md:grid-cols-[minmax(0,2fr)_1fr_1fr_auto] gap-4 items-center entry p-5 border-b last:border-0">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h2 className="font-bold text-base">{url ? <a className="hover:underline" target="_blank" rel="noreferrer" href={url}>{item.site} ↗</a> : item.site}</h2>
                <p className="muted">{item.username}</p>
                <div className="flex gap-3 text-xs accent mt-2">
                  <button onClick={() => copyText(item.site)}>Copy site</button>
                  <button onClick={() => copyText(item.username)}>Copy username</button>
                </div>
              </div>
              <Stamp label="Date added" value={item.createdAt} />
              <Stamp label="Date modified" value={item.updatedAt} fallback={item.createdAt ? "No edits recorded" : "Unknown"} />
              <div className="flex flex-wrap gap-3 items-center font-medium">
                <button className="pill px-3 py-2" disabled={!item.password} onClick={() => copyText(item.password)}>{item.password ? "Copy password" : "Unavailable"}</button>
                {!item.isBase && <>
                  <button disabled={!item.password} onClick={() => openEditor(item)}>Edit</button>
                  <button className="danger" onClick={() => deletePassword(item._id)}>Delete</button>
                </>}
              </div>
            </article>
          );
        })}
      </section>
      <dialog ref={dialog} aria-labelledby="editor-title" className="paper w-[min(92vw,430px)]" onCancel={e => saving && e.preventDefault()} onClose={() => {
        setVisible(false);
        setform({ site: "", username: "", password: "" });
      }}>
        <form className="grid gap-5 p-6" onSubmit={e => { e.preventDefault(); savePassword(); }}>
          <h2 id="editor-title" className="text-xl font-bold">{form._id ? "Edit login" : "Add login"}</h2>
          {["site", "username", "password"].map(key => (
            <label className="grid gap-1 font-medium" key={key}>
              {{site:"Website", username:"Username or email", password:"Password"}[key]}
              <input required disabled={saving} className="field min-w-0" autoComplete={key === "password" ? "new-password" : "off"} type={key === "password" && !visible ? "password" : "text"} value={form[key]} onChange={e => setform({...form, [key]:e.target.value})} />
            </label>
          ))}
          <button type="button" className="justify-self-start accent" onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"} password</button>
          <div className="flex justify-end gap-5">
            <button type="button" disabled={saving} onClick={() => dialog.current.close()}>Cancel</button>
            <button className="primary" disabled={saving}>{saving ? "Saving…" : "Save login"}</button>
          </div>
        </form>
      </dialog>
    </main>
  );
};

function Stamp({ label, value, fallback = "Unknown" }) {
  const date = value && new Date(value);
  return <div>
    <p className="text-xs muted mb-1">{label}</p>
    {date && Number.isFinite(date.getTime()) ?
      <time dateTime={date.toISOString()}>{date.toLocaleString("en-GB", {dateStyle:"medium", timeStyle:"short"})}</time> : fallback}
  </div>;
}

function website(site) {
  try {
    const url = new URL(site.includes("://") ? site : "https://" + site);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function selectRows(entries, search, sort) {
  const query = search.trim().toLowerCase();
  const field = sort === "modified" ? "updatedAt" : "createdAt";
  const timestamp = entry => Date.parse(entry[field]) || 0;
  return entries.filter(entry =>
    [entry.site, entry.username].some(value => value.toLowerCase().includes(query))
  ).sort((a,b) => sort === "site" ? a.site.localeCompare(b.site) : timestamp(b) - timestamp(a));
}

export default Manager;
