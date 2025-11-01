import React, { useEffect, useState } from "react";
import { fetchEntries, createEntry, updateEntry, deleteEntry } from "./api";

export default function App() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    type: "expense", 
    title: "", 
    amount: "", 
    date: new Date().toISOString().slice(0,10)
  });
  const [editing, setEditing] = useState(null);
  const [filterMonth, setFilterMonth] = useState("");

  // Load entries from backend - reload when filterMonth changes
  useEffect(() => { 
    loadEntries(filterMonth); 
  }, [filterMonth]);

  async function loadEntries(month) {
    const data = await fetchEntries(month);
    setEntries(data);
  }

  // Handle form submit (add or update)
  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form, amount: Number(Number(form.amount).toFixed(2)) };
    if (editing) {
      await updateEntry(editing.id, payload);
      setEditing(null);
    } else {
      await createEntry(payload);
    }
    setForm({ type: "expense", title: "", amount: "", date: new Date().toISOString().slice(0,10) });
    loadEntries(filterMonth);
  }

  function handleEdit(entry) {
    setEditing(entry);
    setForm({ type: entry.type, title: entry.title, amount: entry.amount, date: entry.date });
  }

  async function handleDelete(id) {
    if (window.confirm("ลบรายการนี้หรือไม่?")) {
      await deleteEntry(id);
      loadEntries(filterMonth);
    }
  }

  // Calculate monthly summary
  const totalIncome = entries.filter(e => e.type==="income").reduce((sum,e)=>sum+Number(e.amount),0);
  const totalExpense = entries.filter(e => e.type==="expense").reduce((sum,e)=>sum+Number(e.amount),0);
  const balance = totalIncome - totalExpense;

  return (
    <div style={{ padding: 20 }}>
      <h2>ระบบบันทึกรายรับ/รายจ่าย</h2>

      {/* Month filter */}
      <div style={{ marginBottom: 10 }}>
        <label>เลือกเดือน: </label>
        <input type="month" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)} />
        {filterMonth && (
          <button onClick={() => setFilterMonth("")} style={{ marginLeft: 8 }}>
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
          <option value="income">รายรับ</option>
          <option value="expense">รายจ่าย</option>
        </select>
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="ชื่อรายการใช้จ่าย" required />
        <input value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="จำนวนเงิน" required />
        <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
        <button type="submit">{editing ? "แก้ไข" : "เพิ่มรายการ"}</button>
        {editing && (
          <button type="button" onClick={() => {
            setEditing(null);
            setForm({ type: "expense", title: "", amount: "", date: new Date().toISOString().slice(0,10) });
          }}>
            ยกเลิก
          </button>
        )}
      </form>

      {/* Table */}
      <table border="1" cellPadding="6" style={{ width: "100%", marginBottom: 20 }}>
        <thead>
          <tr>
            <th>#</th>
            <th>ประเภท</th>
            <th>ชื่อรายการใช้จ่าย</th>
            <th>จำนวนเงิน</th>
            <th>วันที่ใช้จ่าย</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: 20 }}>
                ไม่มีรายการ
              </td>
            </tr>
          ) : (
            entries.map((e,i) => (
              <tr key={e.id}>
                <td>{i+1}</td>
                <td>{e.type==="income"?"รายรับ":"รายจ่าย"}</td>
                <td>{e.title}</td>
                <td>{Number(e.amount).toFixed(2)}</td>
                <td>{e.date}</td>
                <td>
                  <button onClick={() => handleEdit(e)}>แก้ไข</button>{" "}
                  <button onClick={() => handleDelete(e.id)}>ลบ</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Monthly summary */}
      <div>
        <h3>สรุปรายเดือน {filterMonth && `(${filterMonth})`}</h3>
        <p>รวมรายรับ: {totalIncome.toFixed(2)}</p>
        <p>รวมรายจ่าย: {totalExpense.toFixed(2)}</p>
        <p>ยอดคงเหลือ: {balance.toFixed(2)}</p>
      </div>
    </div>
  );
}