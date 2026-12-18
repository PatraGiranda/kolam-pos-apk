import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag,
  Printer,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  LogOut,
  Receipt,
  Coffee,
  Utensils,
  Edit3,
  Banknote,
  QrCode,
  ChevronRight,
  Lock,
  Share2,
  Bookmark,
  UserCheck,
  FolderOpen,
  Trash2
} from 'lucide-react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

// ============================================================================
// 1. DATA MASTER & KONFIGURASI AWAL KASIR KOLAM
// ============================================================================
const OUTLETS = [
  { id: 'out-1', code: 'KLM-PS', name: 'KOLAM Panca Sakti', address: 'Jl. Panca Sakti, Makassar' },
  { id: 'out-2', code: 'KLM-02', name: 'KOLAM Cabang 2', address: 'Makassar' },
  { id: 'out-3', code: 'KLM-03', name: 'KOLAM Cabang 3', address: 'Makassar' },
];

const SYSTEM_USERS = [
  { id: 'usr-erni', username: 'erni', password: '050395', name: 'Erni', role: 'Kasir' },
  { id: 'usr-syams', username: 'syams', password: 'kolam123', name: 'Syams', role: 'Kasir' },
];

const INITIAL_MENU_ITEMS = [
  // MAKANAN
  { id: 'mkn-1', code: 'MKN01', name: 'Indomie Kolam', category: 'Makanan', price: 8000, isPriceSet: true, active: true },
  { id: 'mkn-2', code: 'MKN02', name: 'Indomie + Telur Kolam', category: 'Makanan', price: 12000, isPriceSet: true, active: true },
  { id: 'mkn-3', code: 'MKN03', name: 'Indomie Double + Telur Kolam', category: 'Makanan', price: 18000, isPriceSet: true, active: true },
  { id: 'mkn-4', code: 'MKN04', name: 'Indomie + Es Teh Kolam', category: 'Makanan', price: 10000, isPriceSet: true, active: true },
  { id: 'mkn-5', code: 'MKN05', name: 'Indomie + Telur + Es Teh Kolam', category: 'Makanan', price: 14000, isPriceSet: true, active: true },
  { id: 'mkn-6', code: 'MKN06', name: 'Indomie Double + Telur + Es Teh Kolam', category: 'Makanan', price: 20000, isPriceSet: true, active: true },
  { id: 'mkn-7', code: 'MKN07', name: 'Nasi Goreng KOLAM Spesial', category: 'Makanan', price: 13000, isPriceSet: true, active: true },
  { id: 'mkn-8', code: 'MKN08', name: 'Chicken Popcorn Sambal Geprek', category: 'Makanan', price: 16000, isPriceSet: true, active: true },
  { id: 'mkn-9', code: 'MKN09', name: 'Nasi Telur Barendo', category: 'Makanan', price: 10000, isPriceSet: true, active: true },
  // MINUMAN
  { id: 'mnm-1', code: 'MNM01', name: 'Kopi Gula Aren', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-2', code: 'MNM02', name: 'Kopi Susu Dingin', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-3', code: 'MNM03', name: 'Ice Coklat', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-4', code: 'MNM04', name: 'Ice Taro', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-5', code: 'MNM05', name: 'Ice Red Velvet', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-6', code: 'MNM06', name: 'Ice Lemon Tea', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-7', code: 'MNM07', name: 'Ice Leci Tea', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-8', code: 'MNM08', name: 'Ice Green Tea Matcha', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-9', code: 'MNM09', name: 'Ice Thai Tea', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-10', code: 'MNM10', name: 'Pure Matcha', category: 'Minuman', price: 13000, isPriceSet: true, active: true },
  { id: 'mnm-11', code: 'MNM11', name: 'Es Teh', category: 'Minuman', price: 5000, isPriceSet: true, active: true },
  { id: 'mnm-12', code: 'MNM12', name: 'Es Teh Susu', category: 'Minuman', price: 10000, isPriceSet: true, active: true },
  { id: 'mnm-13', code: 'MNM13', name: 'Teh Panas', category: 'Minuman', price: 5000, isPriceSet: true, active: true },
  { id: 'mnm-14', code: 'MNM14', name: 'Teh Susu Panas', category: 'Minuman', price: 10000, isPriceSet: true, active: true },
];

// ============================================================================
// 2. HELPER FORMATTER & WAKTU ASIA/MAKASSAR (WITA)
// ============================================================================
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const getMakassarTimestamp = () => {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const get = (t) => parts.find((p) => p.type === t)?.value || '00';
    const dateStr = `${get('day')}-${get('month')}-${get('year')}`;
    const timeStr = `${get('hour')}:${get('minute')}:${get('second')}`;
    return { dateStr, timeStr, fullStr: `${dateStr} ${timeStr}` };
  } catch {
    const d = new Date();
    const dateStr = d.toISOString().slice(0, 10).split('-').reverse().join('-');
    const timeStr = d.toTimeString().slice(0, 8);
    return { dateStr, timeStr, fullStr: `${dateStr} ${timeStr}` };
  }
};

const formatIDR = (amount) =>
  'Rp' + Math.round(Number(amount) || 0).toLocaleString('id-ID');

const formatPlain = (amount) =>
  Math.round(Number(amount) || 0).toLocaleString('id-ID');

// ============================================================================
// 3. INDEXEDDB OFFLINE STORAGE ENGINE
// ============================================================================
const IDB_NAME = 'kolam_pos_new_db';
const IDB_STORE = 'transactions';

const openKolamIDB = () =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'transaction_uuid' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const idbSaveTransaction = async (tx) => {
  try {
    const db = await openKolamIDB();
    return await new Promise((resolve, reject) => {
      const tr = db.transaction(IDB_STORE, 'readwrite');
      tr.objectStore(IDB_STORE).put(tx);
      tr.oncomplete = () => resolve(true);
      tr.onerror = () => reject(tr.error);
    });
  } catch {
    return false;
  }
};

const idbGetAllTransactions = async () => {
  try {
    const db = await openKolamIDB();
    return await new Promise((resolve, reject) => {
      const tr = db.transaction(IDB_STORE, 'readonly');
      const req = tr.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => {
        const res = req.result || [];
        res.sort((a, b) => (b.created_epoch || 0) - (a.created_epoch || 0));
        resolve(res);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
};

// ============================================================================
// 4. ESC/POS THERMAL 58MM & PDF GENERATOR ENGINE
// ============================================================================
const buildEscPosReceipt58mm = (tx, settings) => {
  const encoder = new TextEncoder();
  const chunks = [];
  const push = (...bytes) => chunks.push(new Uint8Array(bytes));
  const text = (str) => chunks.push(encoder.encode(str + '\n'));
  const lineCols = (left, right, width = 32) => {
    const l = String(left);
    const r = String(right);
    const spaces = Math.max(1, width - l.length - r.length);
    text(l + ' '.repeat(spaces) + r);
  };

  push(0x1b, 0x40); // Initialize
  push(0x1b, 0x61, settings?.headerAlign === 'left' ? 0x00 : 0x01);
  push(0x1b, 0x45, 0x01);
  push(0x1d, 0x21, 0x11);
  text('KOLAM');
  push(0x1d, 0x21, 0x00);
  text('KOPI LAMMORO');
  push(0x1b, 0x45, 0x00);
  text(tx.outlet_name || 'KOLAM Panca Sakti');
  text('================================');

  push(0x1b, 0x61, 0x00);
  text(`No. Nota: ${tx.tx_number}`);
  text(`Tanggal : ${tx.date_str}`);
  text(`Kasir   : ${tx.cashier_name}`);
  if (tx.customer_name) text(`Customer: ${tx.customer_name}`);
  text(`Metode  : ${tx.payment_method}`);
  text('--------------------------------');

  (tx.items || []).forEach((item) => {
    text(item.name);
    lineCols(`${item.qty} x ${formatPlain(item.price)}`, formatPlain(item.qty * item.price));
  });

  text('--------------------------------');
  lineCols('Subtotal', formatPlain(tx.subtotal));
  if (tx.discount_amount > 0) {
    lineCols('Diskon', `-${formatPlain(tx.discount_amount)}`);
  }
  push(0x1b, 0x45, 0x01);
  lineCols('TOTAL', `Rp${formatPlain(tx.total)}`);
  push(0x1b, 0x45, 0x00);

  if (tx.payment_method === 'CASH') {
    lineCols('Tunai', formatPlain(tx.amount_paid));
    lineCols('Kembalian', formatPlain(tx.change_amount));
  } else {
    lineCols('Dibayar QRIS', formatPlain(tx.amount_paid));
    if (tx.qris_ref) text(`Ref: ${tx.qris_ref}`);
  }

  text('================================');
  push(0x1b, 0x61, 0x01);
  push(0x1b, 0x45, 0x01);
  text('STATUS: LUNAS');
  text('TERIMA KASIH');
  push(0x1b, 0x45, 0x00);
  text('Selamat Menikmati\n\n\n');

  if (settings?.autoCut) {
    push(0x1d, 0x56, 0x41, 0x03);
  }

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const merged = new Uint8Array(totalLen);
  let offset = 0;
  chunks.forEach((c) => {
    merged.set(c, offset);
    offset += c.length;
  });
  return merged;
};

const uint8ArrayToBase64 = (bytes) => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const imageToEscPosRasterBytes = (dataUrl, maxWidth = 224) =>
  new Promise((resolve) => {
    if (!dataUrl || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const aspect = img.height / (img.width || 1);
        const width = Math.min(maxWidth, Math.max(64, Math.floor(maxWidth / 8) * 8));
        const height = Math.max(32, Math.round(width * aspect));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const imgData = ctx.getImageData(0, 0, width, height).data;
        const widthBytes = width / 8;
        const xL = widthBytes & 0xff;
        const xH = (widthBytes >> 8) & 0xff;
        const yL = height & 0xff;
        const yH = (height >> 8) & 0xff;

        const header = [0x1b, 0x61, 0x01, 0x1d, 0x76, 0x30, 0x00, xL, xH, yL, yH];
        const bitmap = new Uint8Array(header.length + widthBytes * height + 1);
        bitmap.set(header, 0);

        let offset = header.length;
        for (let y = 0; y < height; y++) {
          for (let xb = 0; xb < widthBytes; xb++) {
            let byte = 0;
            for (let bit = 0; bit < 8; bit++) {
              const x = xb * 8 + bit;
              const idx = (y * width + x) * 4;
              const r = imgData[idx];
              const g = imgData[idx + 1];
              const b = imgData[idx + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              if (lum < 145) {
                byte |= 1 << (7 - bit);
              }
            }
            bitmap[offset++] = byte;
          }
        }
        bitmap[offset] = 0x0a;
        resolve(bitmap);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });

// Builder Struk ESC/POS Rekap Hari Ini 58mm
const buildEscPosDailySummary58mm = (outlet, detail, expenses, cashierName, dateStr) => {
  const encoder = new TextEncoder();
  const chunks = [];
  const push = (...bytes) => chunks.push(new Uint8Array(bytes));
  const text = (str) => chunks.push(encoder.encode(str + '\n'));
  const lineCols = (left, right, width = 32) => {
    const l = String(left);
    const r = String(right);
    const spaces = Math.max(1, width - l.length - r.length);
    text(l + ' '.repeat(spaces) + r);
  };

  push(0x1b, 0x40);
  push(0x1b, 0x61, 0x01);
  push(0x1b, 0x45, 0x01);
  text('KASIR KOLAM');
  text('STRUK HARI INI');
  push(0x1b, 0x45, 0x00);
  text(outlet.name);
  text('================================');

  push(0x1b, 0x61, 0x00);
  text(`Tanggal: ${dateStr}`);
  text(`Kasir  : ${cashierName}`);
  text('--------------------------------');
  lineCols('Modal Awal', formatPlain(detail.openingCapital));
  lineCols('Pemasukan Produk CASH', formatPlain(detail.cashIncome));
  lineCols('Pemasukan QRIS', formatPlain(detail.qrisIncome));
  lineCols('Pengeluaran', `-${formatPlain(detail.totalExpense)}`);
  if (detail.ownerCashReimbursement > 0) {
    lineCols('Ganti Cash Owner', `+${formatPlain(detail.ownerCashReimbursement)}`);
  }

  if (expenses.length > 0) {
    text('--------------------------------');
    text('Rincian Pengeluaran:');
    expenses.forEach((exp) => {
      lineCols(`- ${exp.title.slice(0, 17)}`, formatPlain(exp.amount));
    });
  }

  text('--------------------------------');
  push(0x1b, 0x45, 0x01);
  lineCols('TOTAL UANG DI LACI', `Rp${formatPlain(detail.expectedDrawerCash)}`);
  push(0x1b, 0x45, 0x00);
  text('================================\n\n\n');
  push(0x1d, 0x56, 0x41, 0x03);

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const merged = new Uint8Array(totalLen);
  let offset = 0;
  chunks.forEach((c) => {
    merged.set(c, offset);
    offset += c.length;
  });
  return merged;
};

// Helper internal membuat dokumen PDF A4 multi-halaman dari array baris teks
const createMultiPagePdfBlob = (lines) => {
  const escapePdfText = (str) =>
    String(str || '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  const linesPerPage = 50;
  const pagesLines = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pagesLines.push(lines.slice(i, i + linesPerPage));
  }
  if (pagesLines.length === 0) pagesLines.push(['KASIR KOLAM']);

  const objects = [];
  const addObj = (content) => {
    objects.push(content);
    return objects.length;
  };

  const catalogObjId = addObj('');
  const pagesObjId = addObj('');
  const fontObjId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  const pageIds = [];
  pagesLines.forEach((pLines, pageIdx) => {
    let stream = 'BT\n/F1 8.5 Tf\n35 805 Td\n14 TL\n';
    pLines.forEach((line, idx) => {
      const escaped = escapePdfText(line);
      if (idx === 0) {
        stream += `(${escaped}) Tj\n`;
      } else {
        stream += `T*\n(${escaped}) Tj\n`;
      }
    });
    stream += `T*\n(Halaman ${pageIdx + 1} dari ${pagesLines.length}) Tj\nET`;

    const contentObjId = addObj(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    );
    const pageObjId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>`
    );
    pageIds.push(pageObjId);
  });

  objects[catalogObjId - 1] = `<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`;
  objects[pagesObjId - 1] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((objContent, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${objContent}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

const padPdfCol = (left, right, width = 68) => {
  const l = String(left);
  const r = String(right);
  const space = Math.max(2, width - l.length - r.length);
  return l + ' '.repeat(space) + r;
};

// PDF Laporan Detail Transaksi & Omzet
const buildSalesReportPdfBlob = (outlet, summary, txList, cashierName, dateStr) => {
  const paidTxs = txList.filter((t) => t.payment_status === 'PAID');
  const voidedTxs = txList.filter((t) => t.payment_status === 'VOIDED');

  let foodRevenue = 0;
  let drinkRevenue = 0;
  let foodQty = 0;
  let drinkQty = 0;
  let totalGross = 0;
  let totalDiscount = 0;
  const itemSalesMap = {};

  paidTxs.forEach((tx) => {
    totalGross += Number(tx.subtotal) || 0;
    totalDiscount += Number(tx.discount_amount) || 0;
    (tx.items || []).forEach((item) => {
      const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
      if (item.category === 'Makanan') {
        foodRevenue += lineTotal;
        foodQty += Number(item.qty) || 0;
      } else {
        drinkRevenue += lineTotal;
        drinkQty += Number(item.qty) || 0;
      }
      const key = `${item.name}__${item.price}`;
      if (!itemSalesMap[key]) {
        itemSalesMap[key] = {
          name: item.name,
          category: item.category,
          price: Number(item.price) || 0,
          qty: 0,
          total: 0,
        };
      }
      itemSalesMap[key].qty += Number(item.qty) || 0;
      itemSalesMap[key].total += lineTotal;
    });
  });

  const soldItemsDetail = Object.values(itemSalesMap).sort((a, b) => b.qty - a.qty);

  const lines = [
    '====================================================================',
    'KOLAM - KOPI LAMMORO',
    'LAPORAN DETAIL TRANSAKSI & OMZET PENJUALAN',
    '====================================================================',
    `Cabang / Outlet : ${outlet.name} (${outlet.code})`,
    `Alamat Outlet   : ${outlet.address || '-'}`,
    `Waktu Cetak     : ${dateStr} WITA`,
    `Kasir Pelapor   : ${cashierName}`,
    '====================================================================',
    'I. REKAPITULASI OMZET & KEUANGAN',
    '--------------------------------------------------------------------',
    padPdfCol('Jumlah Transaksi Lunas (PAID)', `${paidTxs.length} Transaksi`),
    padPdfCol('Jumlah Transaksi Batal (VOID)', `${voidedTxs.length} Transaksi`),
    padPdfCol(`Penjualan Makanan (${foodQty} porsi)`, formatIDR(foodRevenue)),
    padPdfCol(`Penjualan Minuman (${drinkQty} cup)`, formatIDR(drinkRevenue)),
    padPdfCol('Omzet Kotor (Subtotal)', formatIDR(totalGross)),
    padPdfCol('Total Potongan Diskon', `-${formatIDR(totalDiscount)}`),
    '--------------------------------------------------------------------',
    padPdfCol('Omzet Metode CASH (Tunai)', formatIDR(summary.cashTotal)),
    padPdfCol('Omzet Metode QRIS (Non-Tunai)', formatIDR(summary.qrisTotal)),
    padPdfCol('TOTAL OMZET BERSIH DITERIMA', formatIDR(summary.totalRevenue)),
    '====================================================================',
    'II. RINCIAN PENJUALAN PER MENU (TERJUAL)',
    '--------------------------------------------------------------------',
  ];

  if (soldItemsDetail.length === 0) {
    lines.push('Belum ada item menu terjual.');
  } else {
    soldItemsDetail.forEach((m, idx) => {
      lines.push(`${idx + 1}. ${m.name} [${m.category}]`);
      lines.push(
        padPdfCol(
          `   Terjual: ${m.qty} x ${formatIDR(m.price)}`,
          `Total: ${formatIDR(m.total)}`
        )
      );
    });
  }

  lines.push('====================================================================');
  lines.push('III. LOG DETAIL SETIAP TRANSAKSI');
  lines.push('--------------------------------------------------------------------');

  if (txList.length === 0) {
    lines.push('Belum ada transaksi tercatat pada cabang ini.');
  } else {
    txList.forEach((tx, idx) => {
      lines.push(`[${idx + 1}] NO. NOTA: ${tx.tx_number} | STATUS: ${tx.payment_status}`);
      lines.push(`    Waktu : ${tx.date_str} WITA | Kasir: ${tx.cashier_name}`);
      lines.push(`    Metode: ${tx.payment_method}${tx.qris_ref ? ` (Ref QRIS: ${tx.qris_ref})` : ''}`);
      (tx.items || []).forEach((item) => {
        const sub = (Number(item.qty) || 0) * (Number(item.price) || 0);
        lines.push(
          padPdfCol(`      * ${item.name} (${item.qty}x @ ${formatPlain(item.price)})`, formatPlain(sub))
        );
      });
      lines.push(padPdfCol('    TOTAL TAGIHAN', formatIDR(tx.total)));
      lines.push('--------------------------------------------------------------------');
    });
  }

  return createMultiPagePdfBlob(lines);
};

// PDF Rekap Keuangan Hari Ini (Modal Awal, CASH, QRIS, Pengeluaran, Total Laci)
const buildDailySummaryPdfBlob = (outlet, detail, expenses, cashierName, dateStr) => {
  const lines = [
    '====================================================================',
    'KASIR KOLAM',
    'LAPORAN PEMASUKAN & PENGELUARAN HARI INI',
    '====================================================================',
    `Cabang / Outlet : ${outlet.name} (${outlet.code})`,
    `Waktu Cetak     : ${dateStr} WITA`,
    `Kasir Pelapor   : ${cashierName}`,
    '====================================================================',
    'I. RINGKASAN KEUANGAN & LACI KAS HARI INI',
    '--------------------------------------------------------------------',
    padPdfCol('1. Nominal Modal Awal (Tetap)', formatIDR(detail.openingCapital)),
    padPdfCol('2. Pemasukan Produk CASH', formatIDR(detail.cashIncome)),
    padPdfCol('3. Pemasukan QRIS (Non-Tunai)', formatIDR(detail.qrisIncome)),
    padPdfCol('4. Total Pengeluaran Hari Ini', `-${formatIDR(detail.totalExpense)}`),
    padPdfCol('5. Sisa Pemasukan CASH Bersih', formatIDR(detail.netCashSalesAfterExpense)),
  ];

  if (detail.ownerCashReimbursement > 0) {
    lines.push(
      padPdfCol('   Penggantian Cash dari Owner', `+${formatIDR(detail.ownerCashReimbursement)}`)
    );
  }

  lines.push('--------------------------------------------------------------------');
  lines.push(padPdfCol('TOTAL UANG DI LACI KAS', formatIDR(detail.expectedDrawerCash)));
  lines.push('====================================================================');
  lines.push('II. RINCIAN ITEM PENGELUARAN HARI INI');
  lines.push('--------------------------------------------------------------------');

  if (expenses.length === 0) {
    lines.push('Tidak ada pengeluaran tercatat hari ini.');
  } else {
    expenses.forEach((exp, idx) => {
      lines.push(padPdfCol(`${idx + 1}. ${exp.title}`, formatIDR(exp.amount)));
      lines.push(`   Waktu: ${exp.time_str} | Kasir: ${exp.cashier_name}`);
    });
  }

  lines.push('====================================================================');
  return createMultiPagePdfBlob(lines);
};

// ============================================================================
// 5. LOGO KOMPONEN KOLAM (EMBLEM BIJI KOPI MERAH-PUTIH)
// ============================================================================
const KolamBrandBadge = ({ customLogo, size = 'md' }) => {
  const cls = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-24 h-24' : 'w-12 h-12';
  if (customLogo) {
    return (
      <img
        src={customLogo}
        alt="KOLAM Logo"
        className={`${cls} rounded-2xl object-cover border-2 border-red-600 bg-white`}
      />
    );
  }
  return (
    <div
      className={`${cls} rounded-2xl bg-white border-2 border-red-600 flex flex-col items-center justify-center p-1 shadow-md shrink-0 select-none`}
    >
      <svg viewBox="0 0 120 74" className="w-full h-auto" aria-label="KOLAM Kopi Lammoro">
        <path
          d="M28 10 C42 6, 56 12, 60 20 C64 12, 78 6, 92 10 C108 14, 114 34, 106 50 C98 64, 78 68, 60 62 C42 68, 22 64, 14 50 C6 34, 12 14, 28 10 Z"
          fill="#E11D2E"
        />
        <g transform="translate(38, 37) rotate(-22)">
          <ellipse cx="0" cy="0" rx="14" ry="20" fill="#FFFFFF" />
          <path
            d="M0 -18 C-4 -6, 4 6, 0 18"
            stroke="#E11D2E"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <g transform="translate(82, 37) rotate(22)">
          <ellipse cx="0" cy="0" rx="14" ry="20" fill="#FFFFFF" />
          <path
            d="M0 -18 C4 -6, -4 6, 0 18"
            stroke="#E11D2E"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>
      {size === 'lg' && (
        <div className="text-center leading-none mt-0.5">
          <div className="font-black text-red-600 text-sm tracking-tight">KOLAM</div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 6. APLIKASI UTAMA: KASIR KOLAM
// ============================================================================
export default function App() {
  // --- AUTH & OUTLET ---
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedOutletId, setSelectedOutletId] = useState('out-1');
  const [loginUsername, setLoginUsername] = useState('erni');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // --- SHIFT KASIR (MODAL AWAL, PENGELUARAN & TUTUP KASIR) ---
  const [activeShift, setActiveShift] = useState(null);
  const [openingCapitalInput, setOpeningCapitalInput] = useState('');
  const [shiftExpenses, setShiftExpenses] = useState([]);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [showCloseShiftModal, setShowCloseShiftModal] = useState(false);
  const [closedShiftSummary, setClosedShiftSummary] = useState(null);

  // --- NAVIGASI & KONEKTIVITAS ---
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'history' | 'menu' | 'printer'
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [customLogo] = useState(null);

  // --- MENU & PRODUK ---
  const [menuItems, setMenuItems] = useState(INITIAL_MENU_ITEMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Minuman');

  // --- KERANJANG, SIMPAN ORDERAN & PEMBAYARAN ---
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [savedOrders, setSavedOrders] = useState([]);
  const [showSaveOrderModal, setShowSaveOrderModal] = useState(false);

  const [discountType] = useState('nominal');
  const [discountValue, setDiscountValue] = useState(0);
  const [taxPercent] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cashReceived, setCashReceived] = useState('');
  const [qrisMode, setQrisMode] = useState('STATIS');
  const [qrisStatus, setQrisStatus] = useState('PENDING');
  const [qrisRefNumber, setQrisRefNumber] = useState('');
  const [staticQrisImage, setStaticQrisImage] = useState('');

  // --- TRANSAKSI & CETAK STRUK ---
  const [transactions, setTransactions] = useState([]);
  const [activeReceiptTx, setActiveReceiptTx] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showExpenseReceiptModal, setShowExpenseReceiptModal] = useState(false);

  // --- PRINTER THERMAL 58MM & BLUETOOTH STATE ---
  const [btSupported, setBtSupported] = useState(false);
  const [androidBridgeAvailable, setAndroidBridgeAvailable] = useState(false);
  const [btStatus, setBtStatus] = useState('disconnected');
  const [btDevice, setBtDevice] = useState(null);
  const [btCharacteristic, setBtCharacteristic] = useState(null);
  const [btErrorMsg, setBtErrorMsg] = useState('');
  const reconnectTimerRef = useRef(null);

  const [printerSettings, setPrinterSettings] = useState({
    driverMode: 'AUTO',
    paperWidth: '58mm',
    density: 'normal',
    headerAlign: 'center',
    fontType: 'A',
    copies: 1,
    autoPrint: true,
    autoCut: true,
    savedDeviceName: '',
  });

  // --- UI HELPER STATES ---
  const [toast, setToast] = useState(null);
  const [voidModalTx, setVoidModalTx] = useState(null);
  const [voidPin, setVoidPin] = useState('');
  const [voidReason, setVoidReason] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddMenuForm, setShowAddMenuForm] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', category: 'Minuman', price: '' });

  const notify = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3500);
  };

  // ==========================================================================
  // 7. INISIALISASI INDEXEDDB & DETEKSI DRIVER PRINTER
  // ==========================================================================
  useEffect(() => {
    setBtSupported(typeof navigator !== 'undefined' && 'bluetooth' in navigator);
    setAndroidBridgeAvailable(
      typeof window !== 'undefined' && Boolean(window.AndroidBluetoothBridge)
    );

    idbGetAllTransactions().then((list) => {
      setTransactions(list);
    });

    const onOnline = () => {
      setIsOnline(true);
      runOfflineQueueSync();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, []);

  // ==========================================================================
  // 8. MODULAR PRINTER ENGINE (BLE AUTO-RECONNECT + ANDROID SPP + BROWSER)
  // ==========================================================================
  const connectGattDevice = async (device) => {
    setBtStatus('connecting');
    const server = await device.gatt.connect();
    const services = await server.getPrimaryServices();

    let writable = null;
    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties.write || ch.properties.writeWithoutResponse) {
          writable = ch;
          break;
        }
      }
      if (writable) break;
    }

    if (!writable) {
      throw new Error('Karakteristik tulis ESC/POS tidak ditemukan pada printer Bluetooth.');
    }

    setBtDevice(device);
    setBtCharacteristic(writable);
    setBtStatus('connected');
    setBtErrorMsg('');
    setPrinterSettings((prev) => ({
      ...prev,
      savedDeviceName: device.name || 'Thermal 58mm BLE',
    }));
  };

  const handleScanAndPairBluetooth = async () => {
    setBtErrorMsg('');
    if (!btSupported) {
      setBtStatus('error');
      setBtErrorMsg(
        'Web Bluetooth BLE tidak tersedia di browser ini. Gunakan Google Chrome Android atau aktifkan Driver Android Classic SPP / Browser Print.'
      );
      return;
    }

    try {
      setBtStatus('scanning');
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '0000ff00-0000-1000-8000-00805f9b34fb',
        ],
      });

      device.addEventListener('gattserverdisconnected', () => {
        setBtCharacteristic(null);
        setBtStatus('reconnecting');
        notify('Koneksi printer terputus. Mencoba menghubungkan kembali...', 'error');

        let attempts = 0;
        const attemptReconnect = async () => {
          attempts += 1;
          try {
            if (device.gatt) {
              await connectGattDevice(device);
              notify(`Printer ${device.name || 'Thermal'} berhasil terhubung kembali!`, 'success');
              return;
            }
          } catch {
            if (attempts < 4) {
              reconnectTimerRef.current = setTimeout(attemptReconnect, 2500);
            } else {
              setBtStatus('disconnected');
              setBtErrorMsg('Gagal menghubungkan ulang otomatis. Tekan tombol Hubungkan Printer.');
            }
          }
        };
        reconnectTimerRef.current = setTimeout(attemptReconnect, 1500);
      });

      await connectGattDevice(device);
      notify(`Printer terhubung: ${device.name || 'Thermal 58mm'}`, 'success');
    } catch (err) {
      setBtStatus('error');
      setBtErrorMsg(
        err.name === 'NotFoundError'
          ? 'Pemindaian dibatalkan atau printer Bluetooth tidak dipilih.'
          : err.message || 'Gagal menghubungkan printer Bluetooth.'
      );
    }
  };

  const handleDisconnectBluetooth = () => {
    if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    if (btDevice?.gatt?.connected) {
      btDevice.gatt.disconnect();
    }
    setBtDevice(null);
    setBtCharacteristic(null);
    setBtStatus('disconnected');
    notify('Koneksi printer diputuskan.', 'info');
  };

  const sendEscPosBleChunks = async (bytes) => {
    if (!btCharacteristic) throw new Error('BLE Characteristic belum siap.');
    const MTU = 100;
    for (let i = 0; i < bytes.length; i += MTU) {
      const slice = bytes.slice(i, i + MTU);
      if (btCharacteristic.properties.writeWithoutResponse) {
        await btCharacteristic.writeValueWithoutResponse(slice);
      } else {
        await btCharacteristic.writeValue(slice);
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  };

  const executeModularPrint = async (tx) => {
    let escPosBytes = buildEscPosReceipt58mm(tx, printerSettings);

    if (tx.payment_method === 'QRIS' && staticQrisImage) {
      const qrRaster = await imageToEscPosRasterBytes(staticQrisImage, 224);
      if (qrRaster) {
        const encoder = new TextEncoder();
        const qrHeader = encoder.encode('\nQRIS MERCHANT:\n');
        const combined = new Uint8Array(escPosBytes.length + qrHeader.length + qrRaster.length);
        combined.set(escPosBytes, 0);
        combined.set(qrHeader, escPosBytes.length);
        combined.set(qrRaster, escPosBytes.length + qrHeader.length);
        escPosBytes = combined;
      }
    }

    const base64EscPos = uint8ArrayToBase64(escPosBytes);
    const copies = Math.max(1, Number(printerSettings.copies) || 1);
    const mode = printerSettings.driverMode;

    if ((mode === 'AUTO' || mode === 'BLE') && btStatus === 'connected' && btCharacteristic) {
      try {
        for (let i = 0; i < copies; i++) {
          await sendEscPosBleChunks(escPosBytes);
        }
        notify(`Nota ${tx.tx_number} berhasil dicetak (${copies}x) via BLE 58mm!`, 'success');
        return;
      } catch (err) {
        notify(`Error BLE: ${err.message}. Beralih ke fallback cetak...`, 'error');
      }
    }

    if (mode === 'ANDROID_SPP' || (mode === 'AUTO' && androidBridgeAvailable)) {
      if (typeof window !== 'undefined' && window.AndroidBluetoothBridge?.printEscPosBase64) {
        window.AndroidBluetoothBridge.printEscPosBase64(base64EscPos, copies);
        notify(`Nota ${tx.tx_number} dikirim ke Android Classic SPP Bridge!`, 'success');
        return;
      } else if (mode === 'ANDROID_SPP') {
        window.location.href = `rawbt:base64,${base64EscPos}`;
        notify('Mengirim perintah ESC/POS ke layanan Bluetooth Classic Android...', 'info');
        return;
      }
    }

    setActiveReceiptTx(tx);
    setShowReceiptModal(true);
  };

  const handleTestPrint = async () => {
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const testTx = {
      transaction_uuid: generateUUID(),
      tx_number: 'KLM-TEST58',
      outlet_name: outlet.name,
      outlet_address: outlet.address,
      date_str: getMakassarTimestamp().fullStr,
      cashier_name: currentUser?.name || 'Kasir',
      payment_method: 'CASH',
      payment_status: 'PAID',
      items: [{ name: 'Nasi Goreng KOLAM Spesial', qty: 1, price: 13000 }],
      subtotal: 13000,
      discount_amount: 0,
      total: 13000,
      amount_paid: 20000,
      change_amount: 7000,
    };
    await executeModularPrint(testTx);
  };

  // ==========================================================================
  // 9. LOGIKA KASIR (POS), SIMPAN ORDERAN & PEMBAYARAN
  // ==========================================================================
  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.active) return false;
      const matchCat = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.code.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const addToCart = (item) => {
    if (!item.isPriceSet || item.price <= 0) {
      notify(`Harga "${item.name}" belum diisi. Atur harga di tab Menu & QRIS.`, 'error');
      return;
    }
    setCart((prev) => {
      const exist = prev.find((c) => c.id === item.id);
      if (exist) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1, note: '' }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartCalc = useMemo(() => {
    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    let discountAmount = 0;
    if (discountType === 'percent') {
      const pct = Math.min(100, Math.max(0, Number(discountValue) || 0));
      discountAmount = Math.round((subtotal * pct) / 100);
    } else {
      discountAmount = Math.min(subtotal, Math.max(0, Number(discountValue) || 0));
    }
    const netAfterDisc = Math.max(0, subtotal - discountAmount);
    const taxPct = Math.max(0, Number(taxPercent) || 0);
    const taxAmount = Math.round((netAfterDisc * taxPct) / 100);
    const total = netAfterDisc + taxAmount;

    const receivedNum = paymentMethod === 'CASH' ? Number(cashReceived) || 0 : total;
    const changeAmount = paymentMethod === 'CASH' ? Math.max(0, receivedNum - total) : 0;
    const isCashValid = paymentMethod !== 'CASH' || receivedNum >= total;
    const isQrisValid = paymentMethod !== 'QRIS' || qrisStatus === 'PAID';

    return {
      subtotal,
      discountAmount,
      taxPct,
      taxAmount,
      total,
      receivedNum,
      changeAmount,
      isCashValid,
      isQrisValid,
      totalQty: cart.reduce((acc, i) => acc + i.qty, 0),
    };
  }, [cart, discountType, discountValue, taxPercent, paymentMethod, cashReceived, qrisStatus]);

  const openCheckout = () => {
    setPaymentMethod('CASH');
    setCashReceived(String(cartCalc.total));
    setQrisMode('STATIS');
    setQrisStatus('PENDING');
    setQrisRefNumber('');
    setShowPaymentModal(true);
  };

  const handleFinalizeTransaction = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'CASH' && !cartCalc.isCashValid) {
      notify('Uang tunai diterima kurang dari total tagihan!', 'error');
      return;
    }
    if (paymentMethod === 'QRIS' && qrisStatus !== 'PAID') {
      notify('Pembayaran QRIS belum diverifikasi PAID (Lunas)!', 'error');
      return;
    }

    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const txUUID = generateUUID();
    const outletTxs = transactions.filter((t) => t.outlet_id === outlet.id);
    const seq = String(outletTxs.length + 1).padStart(6, '0');
    const txNumber = `${outlet.code}-${seq}`;
    const ts = getMakassarTimestamp();

    const newTransaction = {
      transaction_uuid: txUUID,
      tx_number: txNumber,
      outlet_id: outlet.id,
      outlet_name: outlet.name,
      outlet_address: outlet.address,
      cashier_id: currentUser.id,
      cashier_name: currentUser.name,
      customer_name: customerName.trim() || null,
      date_str: ts.fullStr,
      date_only: ts.dateStr,
      created_epoch: Date.now(),
      items: cart.map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        price: c.price,
        qty: c.qty,
        note: c.note,
      })),
      subtotal: cartCalc.subtotal,
      discount_amount: cartCalc.discountAmount,
      tax_percent: cartCalc.taxPct,
      tax_amount: cartCalc.taxAmount,
      total: cartCalc.total,
      payment_method: paymentMethod,
      payment_status: 'PAID',
      amount_paid: cartCalc.receivedNum,
      change_amount: cartCalc.changeAmount,
      qris_mode: paymentMethod === 'QRIS' ? `QRIS ${qrisMode}` : null,
      qris_ref:
        paymentMethod === 'QRIS'
          ? qrisRefNumber.trim() || `QR-${Date.now().toString().slice(-6)}`
          : null,
      sync_status: navigator.onLine ? 'SYNCED' : 'PENDING_SYNC',
    };

    await idbSaveTransaction(newTransaction);
    setTransactions((prev) => [newTransaction, ...prev]);

    if (editingOrderId) {
      setSavedOrders((prev) => prev.filter((o) => o.id !== editingOrderId));
      setEditingOrderId(null);
    }

    setCart([]);
    setCustomerName('');
    setDiscountValue(0);
    setShowPaymentModal(false);
    setActiveReceiptTx(newTransaction);

    if (printerSettings.autoPrint) {
      await executeModularPrint(newTransaction);
    } else {
      setShowReceiptModal(true);
    }

    if (!navigator.onLine) {
      notify('Mode Offline: Transaksi disimpan lokal & akan disinkronkan saat online.', 'info');
    }
  };

  const handleVoidSubmit = async () => {
    if (!voidModalTx) return;
    if (voidPin !== '050395') {
      notify('PIN Otorisasi Void salah! Gunakan sandi 050395.', 'error');
      return;
    }
    if (!voidReason.trim()) {
      notify('Alasan pembatalan wajib diisi.', 'error');
      return;
    }

    const updatedTx = {
      ...voidModalTx,
      payment_status: 'VOIDED',
      void_reason: voidReason.trim(),
      voided_by: currentUser.name,
      sync_status: navigator.onLine ? 'SYNCED' : 'PENDING_SYNC',
    };

    await idbSaveTransaction(updatedTx);
    setTransactions((prev) =>
      prev.map((t) => (t.transaction_uuid === updatedTx.transaction_uuid ? updatedTx : t))
    );
    notify(`Transaksi ${voidModalTx.tx_number} dibatalkan (VOID).`, 'success');
    setVoidModalTx(null);
    setVoidPin('');
    setVoidReason('');
  };

  // ==========================================================================
  // 10. MANAJEMEN MENU & QRIS MERCHANT
  // ==========================================================================
  const handleSaveMenuEdit = (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    const p = Number(editingProduct.price) || 0;
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === editingProduct.id
          ? {
              ...m,
              name: editingProduct.name.trim() || m.name,
              category: editingProduct.category,
              price: p,
              isPriceSet: p > 0,
            }
          : m
      )
    );
    notify('Menu berhasil diperbarui.', 'success');
    setEditingProduct(null);
  };

  const handleCreateMenu = (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    const p = Number(newProduct.price) || 0;
    const created = {
      id: generateUUID(),
      code: `${newProduct.category === 'Makanan' ? 'MKN' : 'MNM'}${String(menuItems.length + 1).padStart(2, '0')}`,
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: p,
      isPriceSet: p > 0,
      active: true,
    };
    setMenuItems((prev) => [...prev, created]);
    notify(`Menu "${created.name}" (${created.category}) ditambahkan.`, 'success');
    setNewProduct({ name: '', category: 'Minuman', price: '' });
    setShowAddMenuForm(false);
  };

  const handleQrisImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setStaticQrisImage(reader.result);
      notify('Gambar QRIS Statis Merchant berhasil dipasang!', 'success');
    };
    reader.readAsDataURL(file);
  };

  // ==========================================================================
  // 11. DATA ISOLASI PER CABANG, KEUANGAN SHIFT & EKSPOR PDF
  // ==========================================================================
  const outletTransactions = useMemo(
    () => transactions.filter((t) => t.outlet_id === selectedOutletId),
    [transactions, selectedOutletId]
  );

  const currentShiftTransactions = useMemo(() => {
    if (!activeShift) return outletTransactions;
    return outletTransactions.filter(
      (t) => (t.created_epoch || 0) >= (activeShift.opened_epoch || 0)
    );
  }, [outletTransactions, activeShift]);

  const currentShiftExpenses = useMemo(() => {
    if (!activeShift) return shiftExpenses.filter((e) => e.outlet_id === selectedOutletId);
    return shiftExpenses.filter(
      (e) =>
        e.outlet_id === selectedOutletId &&
        (e.created_epoch || 0) >= (activeShift.opened_epoch || 0)
    );
  }, [shiftExpenses, selectedOutletId, activeShift]);

  const outletRevenueSummary = useMemo(() => {
    const valid = outletTransactions.filter((t) => t.payment_status === 'PAID');
    const cashTotal = valid
      .filter((t) => t.payment_method === 'CASH')
      .reduce((s, t) => s + t.total, 0);
    const qrisTotal = valid
      .filter((t) => t.payment_method === 'QRIS')
      .reduce((s, t) => s + t.total, 0);
    return {
      count: valid.length,
      totalRevenue: cashTotal + qrisTotal,
      cashTotal,
      qrisTotal,
    };
  }, [outletTransactions]);

  const shiftFinancialDetail = useMemo(() => {
    const paidTxs = currentShiftTransactions.filter((t) => t.payment_status === 'PAID');
    const voidTxs = currentShiftTransactions.filter((t) => t.payment_status === 'VOIDED');
    const cashIncome = paidTxs
      .filter((t) => t.payment_method === 'CASH')
      .reduce((s, t) => s + t.total, 0);
    const qrisIncome = paidTxs
      .filter((t) => t.payment_method === 'QRIS')
      .reduce((s, t) => s + t.total, 0);
    const totalIncome = cashIncome + qrisIncome;
    const totalExpense = currentShiftExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const openingCapital = Number(activeShift?.opening_capital) || 0;

    // Pengeluaran diambil dari pemasukan produk CASH terlebih dahulu agar Modal Awal tetap utuh
    const netCashSalesAfterExpense = Math.max(0, cashIncome - totalExpense);
    const ownerCashReimbursement = Math.max(0, totalExpense - cashIncome);
    const expectedDrawerCash = openingCapital + netCashSalesAfterExpense;

    return {
      openingCapital,
      cashIncome,
      qrisIncome,
      totalIncome,
      totalExpense,
      netCashSalesAfterExpense,
      ownerCashReimbursement,
      expectedDrawerCash,
      paidCount: paidTxs.length,
      voidCount: voidTxs.length,
      paidTxs,
      expenses: currentShiftExpenses,
    };
  }, [currentShiftTransactions, currentShiftExpenses, activeShift]);

  const handleOpenShift = (e) => {
    e.preventDefault();
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const ts = getMakassarTimestamp();
    const capital = Math.max(0, Number(openingCapitalInput) || 0);
    const newShift = {
      shift_id: generateUUID(),
      outlet_id: outlet.id,
      outlet_name: outlet.name,
      cashier_id: currentUser.id,
      cashier_name: currentUser.name,
      opening_capital: capital,
      opened_at: ts.fullStr,
      opened_epoch: Date.now(),
    };
    setActiveShift(newShift);
    setOpeningCapitalInput('');
    notify(`Kasir dibuka dengan Modal Awal ${formatIDR(capital)}`, 'success');
  };

  const handleAddShiftExpense = (e) => {
    e.preventDefault();
    const amt = Number(expenseAmount) || 0;
    if (!expenseTitle.trim() || amt <= 0) {
      notify('Isi keterangan dan nominal pengeluaran dengan benar.', 'error');
      return;
    }
    const ts = getMakassarTimestamp();
    const newExp = {
      id: generateUUID(),
      outlet_id: selectedOutletId,
      cashier_name: currentUser?.name || 'Kasir',
      title: expenseTitle.trim(),
      amount: amt,
      date_only: ts.dateStr,
      time_str: ts.fullStr,
      created_epoch: Date.now(),
    };
    setShiftExpenses((prev) => [newExp, ...prev]);
    setExpenseTitle('');
    setExpenseAmount('');
    notify(`Pengeluaran "${newExp.title}" (${formatIDR(amt)}) dicatat.`, 'success');
  };

  const handleSaveCustomerOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      notify('Keranjang masih kosong!', 'error');
      return;
    }
    const cleanName = customerName.trim();
    if (!cleanName) {
      notify('Masukkan nama customer terlebih dahulu.', 'error');
      return;
    }
    const ts = getMakassarTimestamp();
    if (editingOrderId) {
      setSavedOrders((prev) =>
        prev.map((ord) =>
          ord.id === editingOrderId
            ? {
                ...ord,
                customer_name: cleanName,
                items: [...cart],
                total: cartCalc.total,
                updated_at: ts.fullStr,
              }
            : ord
        )
      );
      notify(`Orderan "${cleanName}" berhasil diperbarui.`, 'success');
    } else {
      const newOrder = {
        id: generateUUID(),
        outlet_id: selectedOutletId,
        customer_name: cleanName,
        items: [...cart],
        total: cartCalc.total,
        created_at: ts.fullStr,
        updated_at: ts.fullStr,
      };
      setSavedOrders((prev) => [newOrder, ...prev]);
      notify(`Orderan atas nama "${cleanName}" disimpan.`, 'success');
    }
    setCart([]);
    setCustomerName('');
    setEditingOrderId(null);
    setShowSaveOrderModal(false);
  };

  const handleLoadSavedOrderToCart = (order) => {
    setCart(order.items || []);
    setCustomerName(order.customer_name || '');
    setEditingOrderId(order.id);
    notify(`Orderan "${order.customer_name}" dimuat ke keranjang.`, 'info');
  };

  const handleDeleteSavedOrder = (orderId) => {
    setSavedOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (editingOrderId === orderId) {
      setEditingOrderId(null);
      setCustomerName('');
      setCart([]);
    }
    notify('Orderan tersimpan dihapus.', 'info');
  };

  const todayExpensesList = useMemo(() => {
    const todayStr = getMakassarTimestamp().dateStr;
    return shiftExpenses.filter(
      (e) =>
        e.outlet_id === selectedOutletId &&
        (e.date_only === todayStr || (e.time_str || '').startsWith(todayStr))
    );
  }, [shiftExpenses, selectedOutletId]);

  const handlePrintTodayExpenses = async () => {
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const ts = getMakassarTimestamp();

    const escPosBytes = buildEscPosDailySummary58mm(
      outlet,
      shiftFinancialDetail,
      todayExpensesList,
      currentUser?.name || 'Kasir',
      ts.fullStr
    );
    const base64EscPos = uint8ArrayToBase64(escPosBytes);
    const mode = printerSettings.driverMode;

    if ((mode === 'AUTO' || mode === 'BLE') && btStatus === 'connected' && btCharacteristic) {
      try {
        await sendEscPosBleChunks(escPosBytes);
        notify('Struk rekap hari ini berhasil dicetak via BLE 58mm!', 'success');
        return;
      } catch {}
    }

    if (mode === 'ANDROID_SPP' || (mode === 'AUTO' && androidBridgeAvailable)) {
      if (typeof window !== 'undefined' && window.AndroidBluetoothBridge?.printEscPosBase64) {
        window.AndroidBluetoothBridge.printEscPosBase64(base64EscPos, 1);
        notify('Struk rekap hari ini dikirim ke printer Bluetooth Android!', 'success');
        return;
      } else if (mode === 'ANDROID_SPP') {
        window.location.href = `rawbt:base64,${base64EscPos}`;
        return;
      }
    }

    setShowExpenseReceiptModal(true);
  };

  const shareOrDownloadPdf = async (pdfBlob, fileName, successToast) => {
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
    if (
      typeof navigator !== 'undefined' &&
      navigator.canShare &&
      navigator.canShare({ files: [pdfFile] })
    ) {
      try {
        await navigator.share({ files: [pdfFile] });
        notify(successToast, 'success');
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    window.open('https://wa.me/', '_blank', 'noopener,noreferrer');
    notify(`File PDF "${fileName}" diunduh! Silakan lampirkan ke WhatsApp.`, 'success');
  };

  const handleSendTodayExpensesPdfToWhatsApp = async () => {
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const ts = getMakassarTimestamp();
    const pdfBlob = buildDailySummaryPdfBlob(
      outlet,
      shiftFinancialDetail,
      todayExpensesList,
      currentUser?.name || 'Kasir',
      ts.fullStr
    );
    await shareOrDownloadPdf(
      pdfBlob,
      `Rekap-Hari-Ini-KOLAM-${outlet.code}-${ts.dateStr}.pdf`,
      'File PDF laporan hari ini siap dikirim ke WhatsApp!'
    );
  };

  const handleSendReportPdfToWhatsApp = async () => {
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const ts = getMakassarTimestamp();
    const pdfBlob = buildSalesReportPdfBlob(
      outlet,
      outletRevenueSummary,
      outletTransactions,
      currentUser?.name || 'Kasir',
      ts.fullStr
    );
    await shareOrDownloadPdf(
      pdfBlob,
      `Laporan-Detail-KOLAM-${outlet.code}-${ts.dateStr}.pdf`,
      'File PDF laporan detail siap dikirim melalui WhatsApp!'
    );
  };

  const handleTriggerCloseShift = () => {
    const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    const ts = getMakassarTimestamp();
    setClosedShiftSummary({
      outlet,
      cashierName: currentUser?.name || 'Kasir',
      openedAt: activeShift?.opened_at || ts.fullStr,
      closedAt: ts.fullStr,
      ...shiftFinancialDetail,
    });
    setShowCloseShiftModal(true);
  };

  const handleConfirmFinishShift = () => {
    setActiveShift(null);
    setShowCloseShiftModal(false);
    setClosedShiftSummary(null);
    setCurrentUser(null);
    notify('Shift kasir berhasil ditutup.', 'success');
  };

  const runOfflineQueueSync = async () => {
    if (!navigator.onLine) return;
    const all = await idbGetAllTransactions();
    const pending = all.filter((t) => t.sync_status === 'PENDING_SYNC');
    if (pending.length === 0) return;

    for (const tx of pending) {
      await idbSaveTransaction({ ...tx, sync_status: 'SYNCED' });
    }
    const refreshed = await idbGetAllTransactions();
    setTransactions(refreshed);
    notify(`${pending.length} transaksi offline berhasil disinkronkan!`, 'success');
  };

  // ==========================================================================
  // 12. LAYAR LOGIN
  // ==========================================================================
  const handleLogin = (e) => {
    e.preventDefault();
    const user = SYSTEM_USERS.find(
      (u) => u.username.toLowerCase() === loginUsername.trim().toLowerCase()
    );
    if (!user || loginPassword !== user.password) {
      setLoginError('Username atau kata sandi salah.');
      return;
    }
    setCurrentUser(user);
    setLoginError('');
    notify(`Login berhasil: ${user.name} (${user.role})`, 'success');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-red-50/40 text-neutral-900 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white border-2 border-red-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-red-600/10">
          <div className="flex flex-col items-center text-center mb-7">
            <KolamBrandBadge customLogo={customLogo} size="lg" />
            <h1 className="text-2xl font-black tracking-tight mt-4 text-neutral-900">
              Kasir <span className="text-red-600">Kolam</span>
            </h1>
            <p className="text-xs text-neutral-500 mt-1">Sistem Kasir &amp; Manajemen Kopi Lammoro</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-red-700 mb-1.5">
                Cabang Outlet
              </label>
              <select
                value={selectedOutletId}
                onChange={(e) => setSelectedOutletId(e.target.value)}
                className="w-full bg-white border-2 border-red-100 rounded-xl px-4 py-3 text-sm text-neutral-900 font-semibold focus:border-red-600 focus:outline-none"
              >
                {OUTLETS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-red-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full bg-white border-2 border-red-100 rounded-xl px-4 py-3 text-sm text-neutral-900 font-semibold focus:border-red-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-red-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-white border-2 border-red-100 rounded-xl px-4 py-3 text-sm text-neutral-900 font-semibold focus:border-red-600 focus:outline-none"
                required
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              Masuk Kasir
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-red-100 grid grid-cols-2 gap-2.5">
            {SYSTEM_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setLoginUsername(u.username);
                  setLoginPassword('');
                  setLoginError('');
                }}
                className="w-full bg-red-50/70 hover:bg-red-100 border border-red-200 rounded-xl py-2.5 px-3 text-center flex flex-col items-center justify-center transition"
              >
                <span className="text-xs font-bold text-red-700">{u.name}</span>
                <span className="text-[11px] text-neutral-500">@{u.username}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // 13. LAYAR BUKA KASIR (INPUT MODAL AWAL SHIFT)
  // ==========================================================================
  if (!activeShift || activeShift.outlet_id !== selectedOutletId) {
    const outletObj = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
    return (
      <div className="min-h-screen bg-red-50/40 text-neutral-900 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white border-2 border-red-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-red-600/10 space-y-5">
          <div className="flex items-center justify-between border-b border-red-100 pb-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white uppercase">
                Buka Kasir Shift
              </span>
              <h2 className="text-xl font-black mt-1 text-neutral-900">Input Nominal Modal Awal</h2>
              <p className="text-xs text-neutral-500">
                {outletObj.name} • Kasir: <strong className="text-red-700">{currentUser.name}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentUser(null)}
              className="p-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 transition"
              title="Ganti Akun"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleOpenShift} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-red-700 mb-1.5">
                Nominal Uang Modal Awal di Laci (IDR)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={openingCapitalInput}
                onChange={(e) => setOpeningCapitalInput(e.target.value)}
                placeholder="Contoh: 100000"
                className="w-full bg-white border-2 border-red-200 focus:border-red-600 rounded-2xl px-4 py-3.5 text-2xl font-black text-neutral-900 focus:outline-none"
                autoFocus
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[100000, 150000, 200000].map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => setOpeningCapitalInput(String(nom))}
                  className="py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold text-red-700 transition"
                >
                  {formatPlain(nom)}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 text-xs text-neutral-700 flex items-center justify-between">
              <span>Modal Awal Tercatat:</span>
              <span className="font-black text-red-600 text-sm">
                {formatIDR(Number(openingCapitalInput) || 0)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 text-sm transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Buka Kasir &amp; Mulai Transaksi</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // 14. ANTARMUKA UTAMA APLIKASI KASIR KOLAM
  // ==========================================================================
  const currentOutlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
  const pendingSyncCount = transactions.filter((t) => t.sync_status === 'PENDING_SYNC').length;

  return (
    <div className="min-h-screen bg-red-50/30 text-neutral-900 flex flex-col font-sans select-none">
      {/* STYLE KHUSUS CETAK THERMAL 58MM */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #kolam-receipt-58mm, #kolam-receipt-58mm *,
          #kolam-expense-receipt-58mm, #kolam-expense-receipt-58mm * { visibility: visible !important; }
          #kolam-receipt-58mm, #kolam-expense-receipt-58mm {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 58mm !important;
            padding: 2mm !important;
            margin: 0 !important;
            background: #fff !important;
            color: #000 !important;
            font-family: 'Courier New', monospace !important;
            font-size: 11px !important;
            line-height: 1.3 !important;
          }
        }
      `}</style>

      {/* TOAST NOTIFIKASI */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-xs sm:text-sm font-bold ${
              toast.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : toast.type === 'success'
                ? 'bg-white text-red-700 border-red-500'
                : 'bg-white text-neutral-900 border-red-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-red-600" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* HEADER BAR */}
      <header className="bg-red-600 text-white border-b border-red-700 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-white text-red-600">
            {currentOutlet.name}
          </span>
          <span className="text-[11px] font-bold text-red-100">• {currentUser.name}</span>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-700 border border-red-500 text-white">
            Modal Awal: {formatIDR(activeShift.opening_capital)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerCloseShift}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-red-600 text-xs font-black flex items-center gap-1.5 shadow-sm transition"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Tutup Kasir</span>
          </button>

          <button
            onClick={() => setActiveTab('printer')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
              btStatus === 'connected'
                ? 'bg-white border-white text-red-600'
                : btStatus === 'reconnecting'
                ? 'bg-red-500 border-red-300 text-white'
                : 'bg-red-700 border-red-500 text-red-100'
            }`}
          >
            {btStatus === 'connected' ? (
              <BluetoothConnected className="w-3.5 h-3.5 text-red-600" />
            ) : (
              <BluetoothOff className="w-3.5 h-3.5 text-red-200" />
            )}
            <span className="hidden md:inline">
              {btStatus === 'connected'
                ? '58mm Terhubung'
                : btStatus === 'reconnecting'
                ? 'Menghubungkan...'
                : 'Printer Offline'}
            </span>
          </button>

          <button
            onClick={runOfflineQueueSync}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
              isOnline
                ? 'bg-red-700 border-red-500 text-white'
                : 'bg-white border-white text-red-600'
            }`}
            title="Status Jaringan"
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-white" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-red-600" />
            )}
            <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
            {pendingSyncCount > 0 && (
              <span className="bg-white text-red-600 px-1.5 rounded-full text-[10px] font-black">
                {pendingSyncCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentUser(null)}
            className="p-2 rounded-xl bg-red-700 hover:bg-white text-white hover:text-red-600 border border-red-500 transition"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* NAVIGATION TABS */}
      <nav className="bg-white border-b border-red-100 px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'pos', label: 'Kasir (POS)', icon: ShoppingBag },
          {
            id: 'history',
            label: 'Pemasukan & Pengeluaran',
            icon: Receipt,
            badge: outletTransactions.length,
          },
          { id: 'menu', label: 'Menu & QRIS', icon: Coffee },
          { id: 'printer', label: 'Printer 58mm', icon: Printer },
        ].map((t) => {
          const IconComponent = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition ${
                active
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-neutral-600 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{t.label}</span>
              {t.badge !== undefined && t.badge > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    active ? 'bg-white text-red-600' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ==================================================================== */}
      {/* TAB 1: MODUL KASIR (POS)                                             */}
      {/* ==================================================================== */}
      {activeTab === 'pos' && (
        <main className="flex-1 p-3 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-5">
          {/* Daftar Orderan Tersimpan (Open Bill) */}
          {savedOrders.filter((o) => o.outlet_id === selectedOutletId).length > 0 && (
            <div className="bg-white rounded-2xl border-2 border-red-200 p-3.5 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black text-red-700 uppercase">
                  <FolderOpen className="w-4 h-4 text-red-600" />
                  <span>
                    Orderan Tersimpan / Belum Bayar (
                    {savedOrders.filter((o) => o.outlet_id === selectedOutletId).length})
                  </span>
                </div>
                <span className="text-[11px] text-neutral-500">
                  Klik Ubah / Bayar untuk melanjutkan
                </span>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {savedOrders
                  .filter((o) => o.outlet_id === selectedOutletId)
                  .map((ord) => (
                    <div
                      key={ord.id}
                      className={`min-w-[220px] p-3 rounded-xl border transition flex flex-col justify-between gap-2 ${
                        editingOrderId === ord.id
                          ? 'bg-red-600 text-white border-red-700'
                          : 'bg-red-50/60 border-red-200 text-neutral-900'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-black text-xs flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5" />
                            {ord.customer_name}
                          </span>
                          <span className="font-black text-xs">{formatIDR(ord.total)}</span>
                        </div>
                        <div
                          className={`text-[10px] mt-1 line-clamp-1 ${
                            editingOrderId === ord.id ? 'text-red-100' : 'text-neutral-500'
                          }`}
                        >
                          {(ord.items || []).map((i) => `${i.name} (${i.qty}x)`).join(', ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedOrderToCart(ord)}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-black transition ${
                            editingOrderId === ord.id
                              ? 'bg-white text-red-600'
                              : 'bg-red-600 text-white hover:bg-red-700'
                          }`}
                        >
                          Ubah / Bayar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedOrder(ord.id)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition ${
                            editingOrderId === ord.id
                              ? 'bg-red-700 text-white'
                              : 'bg-white border border-red-200 text-red-600'
                          }`}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Keranjang Pesanan */}
          <div className="w-full bg-white rounded-2xl border-2 border-red-100 flex flex-col shadow-sm overflow-hidden">
            <div className="bg-red-600 text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShoppingBag className="w-4 h-4 text-white" />
                <span>
                  Keranjang Pesanan ({cartCalc.totalQty})
                  {customerName ? ` • ${customerName}` : ''}
                </span>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={() => {
                    setCart([]);
                    setCustomerName('');
                    setEditingOrderId(null);
                  }}
                  className="text-[11px] bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg text-white font-bold transition"
                >
                  Kosongkan
                </button>
              )}
            </div>

            <div className="p-3.5 max-h-[260px] overflow-y-auto">
              {cart.length === 0 ? (
                <div className="text-center py-6 text-neutral-400 text-xs">
                  Belum ada item di keranjang. Pilih menu di bawah untuk menambahkan pesanan.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-red-50/50 border border-red-100 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs text-neutral-900">{item.name}</div>
                          <div className="text-[11px] text-neutral-500">
                            {formatIDR(item.price)} • Subtotal: {formatIDR(item.price * item.qty)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="w-7 h-7 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center font-bold"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-black">{item.qty}</span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3.5 sm:p-4 border-t border-red-100 bg-red-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center justify-between sm:justify-start gap-6">
                <div className="text-xs text-neutral-600">
                  <span>Subtotal: </span>
                  <span className="font-bold">{formatIDR(cartCalc.subtotal)}</span>
                </div>
                <div className="text-base sm:text-lg font-black text-neutral-900">
                  <span>TOTAL: </span>
                  <span className="text-red-600">{formatIDR(cartCalc.total)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowSaveOrderModal(true)}
                  disabled={cart.length === 0}
                  className="w-full sm:w-auto bg-white hover:bg-red-50 disabled:bg-neutral-100 disabled:text-neutral-400 border-2 border-red-600 disabled:border-neutral-300 text-red-600 font-black py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{editingOrderId ? 'Perbarui Orderan' : 'Simpan Orderan'}</span>
                </button>

                <button
                  onClick={openCheckout}
                  disabled={cart.length === 0}
                  className="w-full sm:w-auto sm:min-w-[190px] bg-red-600 hover:bg-red-700 disabled:bg-neutral-300 text-white font-black py-3 px-6 rounded-xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition"
                >
                  <span>Bayar Sekarang</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Pencarian, Kategori & Grid Produk */}
          <div className="flex-1 space-y-4">
            <div className="bg-white p-3 rounded-2xl border border-red-100 flex flex-col sm:flex-row gap-2.5 shadow-sm">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-red-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu minuman atau makanan..."
                  className="w-full bg-red-50/40 border border-red-100 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div className="flex gap-1.5">
                {['Minuman', 'Makanan', 'Semua'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                      selectedCategory === cat
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredMenu.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                const qty = inCart ? inCart.qty : 0;
                return (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-2xl p-3.5 text-left flex flex-col justify-between shadow-sm transition ${
                      qty > 0
                        ? 'border-red-600 ring-2 ring-red-600/15'
                        : 'border-red-100 hover:border-red-400'
                    }`}
                  >
                    <div onClick={() => addToCart(item)} className="cursor-pointer flex-1">
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-red-700">
                          {item.code}
                        </span>
                        {item.category === 'Makanan' ? (
                          <Utensils className="w-3.5 h-3.5 text-red-600" />
                        ) : (
                          <Coffee className="w-3.5 h-3.5 text-red-500" />
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-neutral-900 line-clamp-2">
                        {item.name}
                      </h4>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-red-50 space-y-2">
                      <div>
                        {item.isPriceSet && item.price > 0 ? (
                          <span className="font-black text-red-600 text-sm">
                            {formatIDR(item.price)}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-600">
                            Harga Belum Diatur
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between bg-red-50/70 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (qty > 0) updateCartQty(item.id, -1);
                          }}
                          disabled={qty === 0}
                          className="w-8 h-8 rounded-lg bg-white border border-red-200 disabled:opacity-40 text-red-600 flex items-center justify-center font-black active:scale-90 transition"
                          aria-label={`Kurangi ${item.name}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-black text-sm text-neutral-900 px-2">{qty}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(item);
                          }}
                          className="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center justify-center font-black shadow-sm active:scale-90 transition"
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: PEMASUKAN, PENGELUARAN & RIWAYAT TRANSAKSI                    */}
      {/* ==================================================================== */}
      {activeTab === 'history' && (
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-red-100">
              <div className="text-[11px] text-neutral-500 font-bold">Modal Awal (Tetap)</div>
              <div className="text-lg font-black text-neutral-900 mt-1">
                {formatIDR(shiftFinancialDetail.openingCapital)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-red-100">
              <div className="text-[11px] text-neutral-500 font-bold">Pemasukan Produk CASH</div>
              <div className="text-lg font-black text-red-600 mt-1">
                {formatIDR(shiftFinancialDetail.cashIncome)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-red-100">
              <div className="text-[11px] text-neutral-500 font-bold">Pengeluaran (Dari CASH)</div>
              <div className="text-lg font-black text-red-700 mt-1">
                -{formatIDR(shiftFinancialDetail.totalExpense)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-red-100">
              <div className="text-[11px] text-neutral-500 font-bold">Sisa CASH Bersih</div>
              <div className="text-lg font-black text-neutral-900 mt-1">
                {formatIDR(shiftFinancialDetail.netCashSalesAfterExpense)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-red-100">
              <div className="text-[11px] text-neutral-500 font-bold">Pemasukan QRIS</div>
              <div className="text-lg font-black text-red-600 mt-1">
                {formatIDR(shiftFinancialDetail.qrisIncome)}
              </div>
            </div>
            <div className="bg-red-600 text-white p-4 rounded-2xl border border-red-700 shadow-sm">
              <div className="text-[11px] text-red-100 font-bold">Total Uang Laci Kas</div>
              <div className="text-lg font-black text-white mt-1">
                {formatIDR(shiftFinancialDetail.expectedDrawerCash)}
              </div>
            </div>
          </div>

          {shiftFinancialDetail.ownerCashReimbursement > 0 && (
            <div className="bg-amber-50 border-2 border-amber-300 text-amber-900 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-black uppercase text-amber-800 block">
                  Info Penggantian Cash dari Owner (Agar Modal Awal Tetap{' '}
                  {formatIDR(shiftFinancialDetail.openingCapital)})
                </span>
                <span>
                  Pemasukan CASH ({formatIDR(shiftFinancialDetail.cashIncome)}) belum mencukupi
                  total pengeluaran ({formatIDR(shiftFinancialDetail.totalExpense)}) karena pembayaran
                  masuk melalui QRIS ({formatIDR(shiftFinancialDetail.qrisIncome)}).
                </span>
              </div>
              <div className="font-black text-sm bg-amber-600 text-white px-3.5 py-2 rounded-xl shrink-0">
                Ganti Cash Owner: {formatIDR(shiftFinancialDetail.ownerCashReimbursement)}
              </div>
            </div>
          )}

          {/* Catat Pengeluaran Kasir */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-red-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="font-black text-sm text-neutral-900">
                  Catat Pengeluaran Kasir (Hari Ini)
                </h3>
                <p className="text-xs text-neutral-500">
                  Catat pembelian bahan dadakan / operasional dari laci kasir agar otomatis
                  terhitung saat Tutup Kasir.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintTodayExpenses}
                  className="px-3 py-2 rounded-xl bg-white border border-red-600 hover:bg-red-50 text-red-600 font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Struk Hari Ini</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendTodayExpensesPdfToWhatsApp}
                  className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Kirim PDF Hari Ini ke WA</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleAddShiftExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={expenseTitle}
                onChange={(e) => setExpenseTitle(e.target.value)}
                placeholder="Keterangan (misal: Beli Es Batu / Galon)"
                className="sm:col-span-2 bg-red-50/40 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:border-red-600 focus:outline-none"
                required
              />
              <input
                type="number"
                min="1"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="Nominal (IDR)"
                className="bg-red-50/40 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:border-red-600 focus:outline-none"
                required
              />
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl py-2.5 px-4 text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Pengeluaran</span>
              </button>
            </form>

            {currentShiftExpenses.length > 0 && (
              <div className="divide-y divide-red-100 border-t border-red-100 pt-2">
                {currentShiftExpenses.map((exp) => (
                  <div key={exp.id} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-neutral-900">{exp.title}</span>
                      <span className="text-neutral-400 ml-2">
                        • {exp.time_str} ({exp.cashier_name})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-red-600">-{formatIDR(exp.amount)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setShiftExpenses((prev) => prev.filter((item) => item.id !== exp.id))
                        }
                        className="p-1 text-neutral-400 hover:text-red-600"
                        title="Hapus pengeluaran"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Transaksi */}
          <div className="bg-white rounded-2xl border border-red-100 overflow-hidden">
            <div className="p-4 border-b border-red-100 flex items-center justify-between">
              <h3 className="font-black text-sm">Daftar Transaksi ({outletTransactions.length})</h3>
              <button
                type="button"
                onClick={handleSendReportPdfToWhatsApp}
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Ekspor Laporan PDF</span>
              </button>
            </div>
            <div className="divide-y divide-red-50">
              {outletTransactions.length === 0 ? (
                <div className="p-8 text-center text-xs text-neutral-400">
                  Belum ada transaksi tercatat pada cabang ini.
                </div>
              ) : (
                outletTransactions.map((tx) => (
                  <div
                    key={tx.transaction_uuid}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-black text-sm">{tx.tx_number}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            tx.payment_status === 'VOIDED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-red-600 text-white'
                          }`}
                        >
                          {tx.payment_status}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700">
                          {tx.payment_method}
                        </span>
                        {tx.customer_name && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-700">
                            {tx.customer_name}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        {tx.date_str} • Kasir: {tx.cashier_name} • Sync: {tx.sync_status}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm mr-2 text-red-600">
                        {formatIDR(tx.total)}
                      </span>
                      <button
                        onClick={() => executeModularPrint(tx)}
                        className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Printer className="w-3.5 h-3.5" /> Cetak Ulang
                      </button>
                      {tx.payment_status === 'PAID' && (
                        <button
                          onClick={() => setVoidModalTx(tx)}
                          className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold transition"
                        >
                          Void
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: KELOLA MENU & PENGATURAN QRIS MERCHANT                        */}
      {/* ==================================================================== */}
      {activeTab === 'menu' && (
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-base text-neutral-900">
                Pengaturan QRIS Statis Merchant
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Unggah gambar barcode QRIS resmi toko agar tampil otomatis saat kasir memilih metode
                pembayaran QRIS dan tercetak di struk.
              </p>
              <label className="inline-flex items-center gap-2 mt-3 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer transition">
                <QrCode className="w-4 h-4" />
                <span>
                  {staticQrisImage ? 'Ganti Gambar QRIS Merchant' : 'Unggah Gambar QRIS Merchant'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrisImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            {staticQrisImage && (
              <img
                src={staticQrisImage}
                alt="Preview QRIS"
                className="w-28 h-28 object-contain bg-white p-2 rounded-xl border border-red-200"
              />
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-red-100 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-black text-base">Daftar Harga Menu Makanan &amp; Minuman</h3>
              <button
                type="button"
                onClick={() => setShowAddMenuForm((prev) => !prev)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Menu Baru</span>
              </button>
            </div>

            {showAddMenuForm && (
              <form
                onSubmit={handleCreateMenu}
                className="p-4 rounded-2xl bg-red-50/70 border border-red-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-[11px] font-bold text-red-700 mb-1">Kategori</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:border-red-600 focus:outline-none"
                  >
                    <option value="Minuman">Minuman</option>
                    <option value="Makanan">Makanan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-red-700 mb-1">Nama Menu</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Contoh: Kopi Susu Gula Aren"
                    className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs focus:border-red-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-red-700 mb-1">Harga (IDR)</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="Contoh: 15000"
                    className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs focus:border-red-600 focus:outline-none"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition"
                  >
                    Simpan Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddMenuForm(false)}
                    className="py-2 px-3 rounded-xl bg-white border border-red-200 text-red-600 font-bold text-xs transition"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {menuItems.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-red-50/40 border border-red-100 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[10px] font-bold text-red-600">
                      {m.category} • {m.code}
                    </div>
                    <div className="font-bold text-sm">{m.name}</div>
                    <div className="text-xs font-black text-red-600 mt-0.5">
                      {formatIDR(m.price)}
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingProduct({ ...m })}
                    className="px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:bg-red-600 hover:text-white text-red-600 text-xs font-bold flex items-center gap-1 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: MODUL PRINTER BLUETOOTH THERMAL 58MM                          */}
      {/* ==================================================================== */}
      {activeTab === 'printer' && (
        <main className="flex-1 p-4 sm:p-6 max-w-4xl w-full mx-auto space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-red-100 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-red-100 pb-4">
              <div>
                <h2 className="text-lg font-black flex items-center gap-2 text-neutral-900">
                  <Printer className="w-5 h-5 text-red-600" />
                  Koneksi Printer Thermal 58mm
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Mendukung Web Bluetooth BLE (Auto-Reconnect), Android Classic Bluetooth SPP Bridge,
                  dan Browser Print 58mm.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {btStatus === 'connected' ? (
                  <button
                    onClick={handleDisconnectBluetooth}
                    className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <BluetoothOff className="w-4 h-4" /> Putuskan Printer
                  </button>
                ) : (
                  <button
                    onClick={handleScanAndPairBluetooth}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                  >
                    <Bluetooth className="w-4 h-4" />
                    {btStatus === 'scanning' ? 'Memindai...' : 'Scan & Hubungkan Printer 58mm'}
                  </button>
                )}
                <button
                  onClick={handleTestPrint}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 border border-red-600 text-red-600 font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Printer className="w-4 h-4" /> Uji Cetak 58mm
                </button>
              </div>
            </div>

            {btErrorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{btErrorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-red-700 mb-1.5">
                  Mode Driver Cetak
                </label>
                <select
                  value={printerSettings.driverMode}
                  onChange={(e) =>
                    setPrinterSettings((prev) => ({ ...prev, driverMode: e.target.value }))
                  }
                  className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-red-600 focus:outline-none"
                >
                  <option value="AUTO">Otomatis (BLE -&gt; Android SPP -&gt; Browser 58mm)</option>
                  <option value="BLE">Web Bluetooth BLE (Chrome Android)</option>
                  <option value="ANDROID_SPP">Android Classic Bluetooth SPP / RawBT</option>
                  <option value="BROWSER">Browser Print Dialog 58mm</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-red-700 mb-1.5">
                  Jumlah Rangkap Struk
                </label>
                <select
                  value={printerSettings.copies}
                  onChange={(e) =>
                    setPrinterSettings((prev) => ({ ...prev, copies: Number(e.target.value) }))
                  }
                  className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-red-600 focus:outline-none"
                >
                  <option value={1}>1x Cetak (Pelanggan)</option>
                  <option value={2}>2x Cetak (Pelanggan + Arsip Dapur)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={printerSettings.autoPrint}
                  onChange={(e) =>
                    setPrinterSettings((prev) => ({ ...prev, autoPrint: e.target.checked }))
                  }
                  className="accent-red-600 w-4 h-4"
                />
                <span>Cetak Struk Otomatis Setelah Pembayaran Lunas</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={printerSettings.autoCut}
                  onChange={(e) =>
                    setPrinterSettings((prev) => ({ ...prev, autoCut: e.target.checked }))
                  }
                  className="accent-red-600 w-4 h-4"
                />
                <span>Kirim Perintah Auto-Cut Kertas (ESC/POS)</span>
              </label>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* MODAL SIMPAN ORDERAN CUSTOMER (OPEN BILL)                            */}
      {/* ==================================================================== */}
      {showSaveOrderModal && (
        <div className="fixed inset-0 z-50 bg-red-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-red-200">
            <div className="bg-red-600 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5" />
                <h3 className="font-black text-base">
                  {editingOrderId ? 'Perbarui Orderan Customer' : 'Simpan Orderan Customer'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveOrderModal(false)}
                className="p-1.5 rounded-xl bg-red-700 text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCustomerOrder} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-red-700 mb-1.5">
                  Nama Customer / Nomor Meja
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Kak Andi / Meja 3"
                  className="w-full bg-white border-2 border-red-200 focus:border-red-600 rounded-xl px-4 py-3 text-sm font-bold text-neutral-900 focus:outline-none"
                  autoFocus
                  required
                />
              </div>
              <div className="p-3 rounded-xl bg-red-50/70 border border-red-100 text-xs flex justify-between">
                <span className="text-neutral-600">Total Sementara ({cartCalc.totalQty} item):</span>
                <span className="font-black text-red-600">{formatIDR(cartCalc.total)}</span>
              </div>
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3.5 rounded-xl text-sm shadow-md transition"
              >
                {editingOrderId ? 'Simpan Perubahan Orderan' : 'Simpan Orderan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL PEMBAYARAN DUAL (CASH & QRIS)                                  */}
      {/* ==================================================================== */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-red-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-red-200">
            <div className="bg-red-600 text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-red-100">Total Tagihan</div>
                <div className="text-2xl font-black text-white">{formatIDR(cartCalc.total)}</div>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="p-2 rounded-xl bg-red-700 text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-red-700 mb-1">
                  Nama Customer / Nomor Meja (Opsional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Kak Andi / Meja 3"
                  className="w-full bg-white border-2 border-red-100 focus:border-red-600 rounded-xl px-3.5 py-2.5 text-sm font-bold text-neutral-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH')}
                  className={`py-3 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                    paymentMethod === 'CASH'
                      ? 'bg-red-50 border-red-600 text-red-700'
                      : 'bg-white border-red-100 text-neutral-500'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> Tunai (CASH)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`py-3 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                    paymentMethod === 'QRIS'
                      ? 'bg-red-50 border-red-600 text-red-700'
                      : 'bg-white border-red-100 text-neutral-500'
                  }`}
                >
                  <QrCode className="w-4 h-4" /> QRIS
                </button>
              </div>

              {paymentMethod === 'CASH' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-red-700 mb-1">
                      Uang Tunai Diterima (IDR)
                    </label>
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="w-full bg-white border-2 border-red-200 rounded-xl px-4 py-3 text-xl font-black text-neutral-900 focus:border-red-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[cartCalc.total, 20000, 50000, 100000].map((nom, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCashReceived(String(nom))}
                        className="py-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold text-red-700 transition"
                      >
                        {i === 0 ? 'Uang Pas' : formatPlain(nom)}
                      </button>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-red-50/70 border border-red-100 flex justify-between items-center">
                    <span className="text-xs text-neutral-600">Kembalian:</span>
                    <span className="text-lg font-black text-red-600">
                      {formatIDR(cartCalc.changeAmount)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {staticQrisImage ? (
                    <div className="bg-white p-3 rounded-2xl border border-red-200 flex flex-col items-center">
                      <img
                        src={staticQrisImage}
                        alt="QRIS Merchant"
                        className="w-44 h-44 object-contain"
                      />
                      <span className="text-[11px] font-bold text-black mt-1">
                        Scan QRIS: {formatIDR(cartCalc.total)}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs">
                      Gambar QRIS Statis Merchant belum diunggah. Unggah di tab{' '}
                      <strong>Menu &amp; QRIS</strong>.
                    </div>
                  )}

                  <input
                    type="text"
                    value={qrisRefNumber}
                    onChange={(e) => setQrisRefNumber(e.target.value)}
                    placeholder="Nomor Referensi / Approval QRIS (Opsional)"
                    className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-xs focus:border-red-600 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setQrisStatus('PAID')}
                    className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition ${
                      qrisStatus === 'PAID'
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'bg-red-50 border-red-300 text-red-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {qrisStatus === 'PAID'
                      ? 'QRIS Terverifikasi LUNAS (PAID)'
                      : 'Konfirmasi Pembayaran QRIS Masuk'}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleFinalizeTransaction}
                disabled={paymentMethod === 'CASH' ? !cartCalc.isCashValid : !cartCalc.isQrisValid}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-neutral-300 text-white font-black py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 text-sm transition"
              >
                <Printer className="w-5 h-5" />
                <span>Selesaikan &amp; Cetak Nota 58mm</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL NOTA 58MM (PRATINJAU & FALLBACK BROWSER PRINT)                 */}
      {/* ==================================================================== */}
      {showReceiptModal && activeReceiptTx && (
        <div className="fixed inset-0 z-50 bg-red-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 border-red-200 flex flex-col max-h-[90vh]">
            <div className="bg-red-600 text-white px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm">Struk Thermal 58mm</span>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="p-1 rounded-lg bg-red-700 text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto bg-red-50/40 flex justify-center">
              <div
                id="kolam-receipt-58mm"
                className="bg-white text-black p-4 shadow-md font-mono text-xs leading-relaxed w-[235px]"
              >
                <div className="text-center border-b border-dashed border-black pb-2 mb-2">
                  <div className="font-black text-base">KOLAM</div>
                  <div className="font-bold text-[11px]">KOPI LAMMORO</div>
                  <div className="text-[10px]">{activeReceiptTx.outlet_name}</div>
                </div>
                <div className="space-y-0.5 text-[11px] border-b border-dashed border-black pb-2 mb-2">
                  <div>Nota   : {activeReceiptTx.tx_number}</div>
                  <div>Tanggal: {activeReceiptTx.date_str}</div>
                  <div>Kasir  : {activeReceiptTx.cashier_name}</div>
                  {activeReceiptTx.customer_name && (
                    <div>Customer: {activeReceiptTx.customer_name}</div>
                  )}
                  <div>Metode : {activeReceiptTx.payment_method}</div>
                </div>
                <div className="space-y-1.5 border-b border-dashed border-black pb-2 mb-2">
                  {activeReceiptTx.items.map((item, idx) => (
                    <div key={idx}>
                      <div className="font-bold">{item.name}</div>
                      <div className="flex justify-between text-[11px]">
                        <span>
                          {item.qty} x {formatPlain(item.price)}
                        </span>
                        <span>{formatPlain(item.qty * item.price)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-1 border-b border-dashed border-black pb-2 mb-2">
                  <div className="flex justify-between font-black text-sm">
                    <span>TOTAL</span>
                    <span>Rp{formatPlain(activeReceiptTx.total)}</span>
                  </div>
                  {activeReceiptTx.payment_method === 'CASH' ? (
                    <>
                      <div className="flex justify-between text-[11px]">
                        <span>Tunai</span>
                        <span>{formatPlain(activeReceiptTx.amount_paid)}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span>Kembalian</span>
                        <span>{formatPlain(activeReceiptTx.change_amount)}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-[11px]">
                        <span>Dibayar QRIS</span>
                        <span>{formatPlain(activeReceiptTx.amount_paid)}</span>
                      </div>
                      {activeReceiptTx.qris_ref && (
                        <div className="text-[10px]">Ref: {activeReceiptTx.qris_ref}</div>
                      )}
                      {staticQrisImage && (
                        <div className="pt-2 mt-1 border-t border-dotted border-black flex flex-col items-center">
                          <div className="text-[9px] font-bold mb-1">QRIS MERCHANT</div>
                          <img
                            src={staticQrisImage}
                            alt="QRIS Merchant"
                            className="w-32 h-32 object-contain bg-white"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="text-center font-bold text-[11px]">
                  <div>STATUS: LUNAS</div>
                  <div>TERIMA KASIH</div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-red-100 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Printer className="w-4 h-4" /> Cetak via Browser (58mm)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL CETAK STRUK REKAP HARI INI (58MM)                              */}
      {/* ==================================================================== */}
      {showExpenseReceiptModal && (
        <div className="fixed inset-0 z-50 bg-red-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 border-red-200 flex flex-col max-h-[90vh]">
            <div className="bg-red-600 text-white px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm">Struk Hari Ini (58mm)</span>
              <button
                onClick={() => setShowExpenseReceiptModal(false)}
                className="p-1 rounded-lg bg-red-700 text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto bg-red-50/40 flex justify-center">
              <div
                id="kolam-expense-receipt-58mm"
                className="bg-white text-black p-4 shadow-md font-mono text-xs leading-relaxed w-[235px]"
              >
                <div className="text-center border-b border-dashed border-black pb-2 mb-2">
                  <div className="font-black text-base">KASIR KOLAM</div>
                  <div className="font-bold text-[11px]">STRUK HARI INI</div>
                  <div className="text-[10px]">{currentOutlet.name}</div>
                </div>
                <div className="space-y-0.5 text-[11px] border-b border-dashed border-black pb-2 mb-2">
                  <div>Tanggal: {getMakassarTimestamp().fullStr}</div>
                  <div>Kasir  : {currentUser?.name}</div>
                </div>
                <div className="space-y-1 border-b border-dashed border-black pb-2 mb-2 text-[11px]">
                  <div className="flex justify-between">
                    <span>Modal Awal</span>
                    <span className="font-bold">
                      {formatPlain(shiftFinancialDetail.openingCapital)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pemasukan Produk CASH</span>
                    <span className="font-bold">{formatPlain(shiftFinancialDetail.cashIncome)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pemasukan QRIS</span>
                    <span className="font-bold">{formatPlain(shiftFinancialDetail.qrisIncome)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pengeluaran</span>
                    <span className="font-bold">
                      -{formatPlain(shiftFinancialDetail.totalExpense)}
                    </span>
                  </div>
                  {shiftFinancialDetail.ownerCashReimbursement > 0 && (
                    <div className="flex justify-between">
                      <span>Ganti Cash Owner</span>
                      <span className="font-bold">
                        +{formatPlain(shiftFinancialDetail.ownerCashReimbursement)}
                      </span>
                    </div>
                  )}
                </div>
                {todayExpensesList.length > 0 && (
                  <div className="space-y-1 border-b border-dashed border-black pb-2 mb-2 text-[11px]">
                    <div className="font-bold">Rincian Pengeluaran:</div>
                    {todayExpensesList.map((exp) => (
                      <div key={exp.id} className="flex justify-between gap-2">
                        <span className="truncate">- {exp.title}</span>
                        <span className="shrink-0">{formatPlain(exp.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between font-black text-sm">
                  <span>TOTAL UANG DI LACI</span>
                  <span>Rp{formatPlain(shiftFinancialDetail.expectedDrawerCash)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-red-100 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Printer className="w-4 h-4" />
                Cetak via Browser (58mm)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT HARGA MENU */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-red-950/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-red-200 rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-black text-base">Edit Menu &amp; Harga</h3>
            <form onSubmit={handleSaveMenuEdit} className="space-y-3">
              <div>
                <label className="block text-xs text-red-700 font-bold mb-1">Kategori</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, category: e.target.value })
                  }
                  className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:border-red-600 focus:outline-none"
                >
                  <option value="Minuman">Minuman</option>
                  <option value="Makanan">Makanan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-red-700 font-bold mb-1">Nama Menu</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-red-700 font-bold mb-1">
                  Harga Jual (IDR)
                </label>
                <input
                  type="number"
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                  className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold transition"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL VOID TRANSAKSI */}
      {voidModalTx && (
        <div className="fixed inset-0 z-50 bg-red-950/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-red-300 rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-black text-base text-red-600">
              Otorisasi Void ({voidModalTx.tx_number})
            </h3>
            <input
              type="password"
              value={voidPin}
              onChange={(e) => setVoidPin(e.target.value)}
              placeholder="Sandi Otorisasi (050395)"
              className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none"
            />
            <input
              type="text"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="Alasan pembatalan..."
              className="w-full bg-white border border-red-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-red-600 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setVoidModalTx(null)}
                className="flex-1 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold transition"
              >
                Batal
              </button>
              <button
                onClick={handleVoidSubmit}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold transition"
              >
                Konfirmasi Void
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL TUTUP KASIR: RINCIAN DETAIL PEMASUKAN & PENGELUARAN            */}
      {/* ==================================================================== */}
      {showCloseShiftModal && closedShiftSummary && (
        <div className="fixed inset-0 z-50 bg-red-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border-2 border-red-200 max-h-[92vh] flex flex-col">
            <div className="bg-red-600 text-white p-5 flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white text-red-600 uppercase">
                  Laporan Tutup Kasir
                </span>
                <h3 className="font-black text-lg mt-1">
                  Rincian Detail Pemasukan &amp; Pengeluaran
                </h3>
                <p className="text-xs text-red-100">
                  {closedShiftSummary.outlet.name} • Kasir: {closedShiftSummary.cashierName}
                </p>
              </div>
              <button
                onClick={() => setShowCloseShiftModal(false)}
                className="p-1.5 rounded-xl bg-red-700 text-white hover:bg-red-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-2.5 bg-red-50/60 p-3.5 rounded-2xl border border-red-100 text-xs">
                <div>
                  <span className="text-neutral-500 block">Waktu Buka Kasir</span>
                  <strong className="text-neutral-900">{closedShiftSummary.openedAt} WITA</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block">Waktu Tutup Kasir</span>
                  <strong className="text-neutral-900">{closedShiftSummary.closedAt} WITA</strong>
                </div>
              </div>

              <div className="bg-red-600 text-white rounded-2xl p-4 space-y-2 shadow-sm">
                <div className="flex justify-between text-xs text-red-100">
                  <span>1. Modal Awal Laci Kas (Dijaga Tetap Utuh)</span>
                  <span className="font-bold text-white">
                    {formatIDR(closedShiftSummary.openingCapital)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-white">
                  <span>
                    2. Pemasukan Produk CASH (
                    {closedShiftSummary.paidTxs.filter((t) => t.payment_method === 'CASH').length}{' '}
                    nota)
                  </span>
                  <span className="font-bold">+{formatIDR(closedShiftSummary.cashIncome)}</span>
                </div>
                <div className="flex justify-between text-xs text-red-100">
                  <span>
                    3. Pengeluaran Shift ({closedShiftSummary.expenses.length} item - dipotong dari
                    CASH)
                  </span>
                  <span className="font-bold">-{formatIDR(closedShiftSummary.totalExpense)}</span>
                </div>
                <div className="flex justify-between text-xs text-white">
                  <span>4. Sisa Pemasukan CASH Bersih</span>
                  <span className="font-bold">
                    {formatIDR(closedShiftSummary.netCashSalesAfterExpense)}
                  </span>
                </div>
                {closedShiftSummary.ownerCashReimbursement > 0 && (
                  <div className="flex justify-between text-xs bg-white/15 px-2.5 py-1.5 rounded-lg text-white">
                    <span>5. Penggantian Cash dari Owner (Agar Modal Awal Tetap Utuh)</span>
                    <span className="font-black">
                      +{formatIDR(closedShiftSummary.ownerCashReimbursement)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-red-100 pt-1">
                  <span>• Pemasukan QRIS (Terpisah / Non-Tunai)</span>
                  <span className="font-bold">{formatIDR(closedShiftSummary.qrisIncome)}</span>
                </div>
                <div className="border-t border-red-500 pt-2.5 mt-2 flex justify-between items-center">
                  <div>
                    <span className="font-black text-xs sm:text-sm uppercase text-white block">
                      Total Uang Tunai di Laci (Modal Awal + CASH Bersih)
                    </span>
                    <span className="text-[11px] text-red-100">
                      Modal Awal tetap {formatIDR(closedShiftSummary.openingCapital)}
                    </span>
                  </div>
                  <span className="text-lg sm:text-xl font-black text-white">
                    {formatIDR(closedShiftSummary.expectedDrawerCash)}
                  </span>
                </div>
              </div>

              <div className="border border-red-100 rounded-2xl overflow-hidden">
                <div className="bg-red-50 px-4 py-2.5 border-b border-red-100 flex items-center justify-between">
                  <span className="font-black text-xs text-red-800">
                    RINCIAN PEMASUKAN ({closedShiftSummary.paidCount} Transaksi Lunas)
                  </span>
                  <span className="font-black text-xs text-red-600">
                    Total: {formatIDR(closedShiftSummary.totalIncome)}
                  </span>
                </div>
                <div className="divide-y divide-red-50 max-h-48 overflow-y-auto">
                  {closedShiftSummary.paidTxs.length === 0 ? (
                    <div className="p-4 text-center text-xs text-neutral-400">
                      Tidak ada transaksi pemasukan pada shift ini.
                    </div>
                  ) : (
                    closedShiftSummary.paidTxs.map((tx) => (
                      <div key={tx.transaction_uuid} className="p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-neutral-900">
                            {tx.tx_number}{' '}
                            <span className="font-normal text-neutral-500">
                              ({tx.payment_method})
                            </span>
                          </span>
                          <span className="font-black text-red-600">+{formatIDR(tx.total)}</span>
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {tx.items.map((i) => `${i.name} (${i.qty}x)`).join(', ')}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border border-red-100 rounded-2xl overflow-hidden">
                <div className="bg-red-50 px-4 py-2.5 border-b border-red-100 flex items-center justify-between">
                  <span className="font-black text-xs text-red-800">
                    RINCIAN PENGELUARAN ({closedShiftSummary.expenses.length} Item)
                  </span>
                  <span className="font-black text-xs text-red-600">
                    Total: -{formatIDR(closedShiftSummary.totalExpense)}
                  </span>
                </div>
                <div className="divide-y divide-red-50 max-h-40 overflow-y-auto">
                  {closedShiftSummary.expenses.length === 0 ? (
                    <div className="p-4 text-center text-xs text-neutral-400">
                      Tidak ada pengeluaran tercatat pada shift ini.
                    </div>
                  ) : (
                    closedShiftSummary.expenses.map((exp) => (
                      <div key={exp.id} className="p-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-neutral-900">{exp.title}</div>
                          <div className="text-[11px] text-neutral-400">{exp.time_str}</div>
                        </div>
                        <span className="font-black text-red-600">-{formatIDR(exp.amount)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-red-50/50 border-t border-red-100 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleSendReportPdfToWhatsApp}
                className="flex-1 py-3 px-4 rounded-xl bg-white border-2 border-red-600 hover:bg-red-50 text-red-600 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-4 h-4" />
                <span>Kirim PDF ke WA</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmFinishShift}
                className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Lock className="w-4 h-4" />
                <span>Selesaikan &amp; Tutup Shift Kasir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}