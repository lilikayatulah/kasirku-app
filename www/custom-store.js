(function() {
  const STORE_KEY = 'kasirku_store_profile';
  let lastCurrentTx = null;

  function getStoreProfile() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || {
        name: 'KASIRKU POS', address: '', phone: '', footer: 'Terima kasih telah berbelanja!', logo: ''
      };
    } catch (e) {
      return { name: 'KASIRKU POS', address: '', phone: '', footer: 'Terima kasih telah berbelanja!', logo: '' };
    }
  }

  function saveStoreProfile(data) {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  }

  function showMsg(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
    }
  }

  const origShowReceipt = window.showReceipt;
  window.showReceipt = function(tx) {
    lastCurrentTx = tx;
    if (typeof origShowReceipt === 'function') origShowReceipt(tx);
    const profile = getStoreProfile();
    const receiptBox = document.getElementById('receipt-content');
    if (!receiptBox) return;

    receiptBox.style.cssText = "background:#fff;padding:16px;border-radius:10px;border:1px solid #e0e6ed;font-family:sans-serif;color:#1e293b;";
    const logoHtml = profile.logo
      ? `<img src="${profile.logo}" style="width:52px;height:52px;border-radius:8px;object-fit:contain;border:1px solid #e2e8f0;padding:2px;background:#fff;">`
      : `<div style="width:46px;height:46px;border-radius:8px;background:#1b5e20;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:18px;">${(profile.name || 'K').charAt(0).toUpperCase()}</div>`;
    const addrHtml = profile.address ? `<div style="font-size:11px;color:#64748b;line-height:1.3;margin-top:2px;">${profile.address.replace(/\n/g, '<br>')}</div>` : '';
    const phoneHtml = profile.phone ? `<div style="font-size:11px;color:#1b5e20;font-weight:600;margin-top:2px;">WA/Telp: ${profile.phone}</div>` : '';
    const itemsRowsHtml = tx.items.map((item, idx) => {
      const bg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';
      return `<tr style="background:${bg};border-bottom:1px solid #f1f5f9;">
        <td style="padding:7px 4px;font-size:12px;"><div style="font-weight:600;">${item.name}</div><div style="font-size:10px;color:#64748b;">@ Rp ${item.price.toLocaleString('id-ID')}</div></td>
        <td style="padding:7px 4px;text-align:center;font-size:12px;font-weight:600;">${item.qty}</td>
        <td style="padding:7px 4px;text-align:right;font-size:12px;font-weight:600;">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</td>
      </tr>`;
    }).join('');

    receiptBox.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;border-bottom:2px solid #1b5e20;padding-bottom:10px;margin-bottom:10px;">
        ${logoHtml}
        <div style="flex:1;"><div style="font-size:15px;font-weight:800;color:#1b5e20;">${profile.name || 'KASIRKU POS'}</div>${addrHtml}${phoneHtml}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;padding:8px 10px;border-radius:6px;margin-bottom:10px;border:1px solid #e2e8f0;">
        <div><div style="font-size:10px;color:#64748b;">NO. NOTA</div><div style="font-size:12px;font-weight:700;">${tx.id}</div><div style="font-size:10px;color:#64748b;">${tx.dateFormatted}</div></div>
        <div style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:800;">LUNAS</div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
        <thead><tr style="background:#1b5e20;color:#fff;font-size:11px;"><th style="padding:6px;text-align:left;">ITEM</th><th style="padding:6px 4px;text-align:center;">QTY</th><th style="padding:6px;text-align:right;">JUMLAH</th></tr></thead>
        <tbody>${itemsRowsHtml}</tbody>
      </table>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;margin-bottom:6px;"><span style="font-size:13px;font-weight:800;">TOTAL BAYAR</span><span style="font-size:15px;font-weight:800;color:#1b5e20;">Rp ${tx.total.toLocaleString('id-ID')}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;"><span>Tunai</span><b>Rp ${tx.cash.toLocaleString('id-ID')}</b></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;"><span>Kembalian</span><b>Rp ${tx.change.toLocaleString('id-ID')}</b></div>
      </div>
      <div style="text-align:center;border-top:1px dashed #cbd5e1;padding-top:8px;"><div style="font-size:11px;font-weight:600;color:#334155;">${profile.footer || 'Terima kasih telah berbelanja!'}</div></div>`;
  };
  const btnOpen = document.getElementById('btn-open-store');
  const modalStore = document.getElementById('modal-store');
  const inputLogo = document.getElementById('input-store-logo');
  const previewLogo = document.getElementById('preview-store-logo');
  const btnRemoveLogo = document.getElementById('btn-remove-logo');
  let tempLogoBase64 = '';

  if (btnOpen && modalStore) {
    btnOpen.addEventListener('click', () => {
      const p = getStoreProfile();
      document.getElementById('input-store-name').value = p.name || '';
      document.getElementById('input-store-address').value = p.address || '';
      document.getElementById('input-store-phone').value = p.phone || '';
      document.getElementById('input-store-footer').value = p.footer || '';
      tempLogoBase64 = p.logo || '';
      previewLogo.src = tempLogoBase64;
      previewLogo.style.display = tempLogoBase64 ? 'block' : 'none';
      btnRemoveLogo.style.display = tempLogoBase64 ? 'inline-block' : 'none';
      modalStore.classList.add('open');
    });
  }

  if (inputLogo) {
    inputLogo.addEventListener('change', (e) => {
      const file = e.target.files.item(0);
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const scale = Math.min(1, 200 / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          tempLogoBase64 = canvas.toDataURL('image/png');
          previewLogo.src = tempLogoBase64;
          previewLogo.style.display = 'block';
          btnRemoveLogo.style.display = 'inline-block';
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (btnRemoveLogo) {
    btnRemoveLogo.addEventListener('click', () => {
      tempLogoBase64 = '';
      previewLogo.style.display = 'none';
      btnRemoveLogo.style.display = 'none';
    });
  }

  const btnSaveStore = document.getElementById('btn-save-store');
  if (btnSaveStore) {
    btnSaveStore.addEventListener('click', () => {
      saveStoreProfile({
        name: document.getElementById('input-store-name').value.trim() || 'KASIRKU POS',
        address: document.getElementById('input-store-address').value.trim(),
        phone: document.getElementById('input-store-phone').value.trim(),
        footer: document.getElementById('input-store-footer').value.trim() || 'Terima kasih telah berbelanja!',
        logo: tempLogoBase64
      });
      modalStore.classList.remove('open');
      showMsg('Identitas toko disimpan!');
    });
  }

  const oldPrintBtn = document.getElementById('btn-print-receipt');
  if (oldPrintBtn) {
    const newPdfBtn = oldPrintBtn.cloneNode(true);
    oldPrintBtn.parentNode.replaceChild(newPdfBtn, oldPrintBtn);
    newPdfBtn.addEventListener('click', async () => {
      if (!lastCurrentTx) return;
      const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      if (!jsPDFClass) {
        showMsg('Engine PDF belum termuat');
        return;
      }

      const tx = lastCurrentTx;
      const p = getStoreProfile();
      const filename = `Nota-${tx.id}.pdf`;
      newPdfBtn.textContent = '⏳ Membuat PDF...';
      newPdfBtn.disabled = true;

      try {
        const doc = new jsPDFClass({ unit: 'mm', format: new Array(105, 175) });
        let y = 10;

        if (p.logo) {
          try { doc.addImage(p.logo, 'PNG', 8, y, 16, 16); } catch (e) {}
        }
        const textX = p.logo ? 27 : 8;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(27, 94, 32);
        doc.text(p.name || 'KASIRKU POS', textX, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(90, 90, 90);
        let subY = y + 9;
        if (p.address) {
          const lines = doc.splitTextToSize(p.address, 68);
          doc.text(lines, textX, subY);
          subY += lines.length * 3.5;
        }
        if (p.phone) {
          doc.text('WA/Telp: ' + p.phone, textX, subY);
          subY += 4;
        }
        y = Math.max(y + 18, subY + 2);

        doc.setDrawColor(27, 94, 32);
        doc.setLineWidth(0.6);
        doc.line(8, y, 97, y);
        y += 5;

        doc.setFontSize(8);
        doc.setTextColor(60, 60, 60);
        doc.text('No. Nota: ' + tx.id, 8, y);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(21, 128, 61);
        doc.text('LUNAS', 97, y, { align: 'right' });
        y += 4;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text(tx.dateFormatted, 8, y);
        y += 6;

        doc.setFillColor(27, 94, 32);
        doc.rect(8, y - 3.5, 89, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text('ITEM', 10, y);
        doc.text('QTY', 63, y, { align: 'center' });
        doc.text('JUMLAH', 95, y, { align: 'right' });
        y += 6;

        doc.setTextColor(30, 30, 30);
        tx.items.forEach((item) => {
          doc.setFont('helvetica', 'bold');
          doc.text(item.name.substring(0, 26), 10, y);
          doc.setFont('helvetica', 'normal');
          doc.text(String(item.qty), 63, y, { align: 'center' });
          doc.text('Rp ' + (item.price * item.qty).toLocaleString('id-ID'), 95, y, { align: 'right' });
          y += 5;
        });

        y += 2;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(8, y, 97, y);
        y += 5;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('TOTAL BAYAR', 8, y);
        doc.setTextColor(27, 94, 32);
        doc.text('Rp ' + tx.total.toLocaleString('id-ID'), 97, y, { align: 'right' });
        y += 5;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(70, 70, 70);
        doc.text('Tunai', 8, y);
        doc.text('Rp ' + tx.cash.toLocaleString('id-ID'), 97, y, { align: 'right' });
        y += 4.5;
        doc.text('Kembalian', 8, y);
        doc.text('Rp ' + tx.change.toLocaleString('id-ID'), 97, y, { align: 'right' });
        y += 8;

        doc.setFontSize(8);
        doc.setTextColor(110, 110, 110);
        doc.text(p.footer || 'Terima kasih telah berbelanja!', 52.5, y, { align: 'center' });

        const dataUri = doc.output('datauristring');
        const base64Data = dataUri.split(',').pop();

        const cap = window.Capacitor;
        if (cap && cap.Plugins && cap.Plugins.Filesystem) {
          const saved = await cap.Plugins.Filesystem.writeFile({
            path: filename,
            data: base64Data,
            directory: 'CACHE'
          });
          if (cap.Plugins.Share) {
            await cap.Plugins.Share.share({
              title: filename,
              text: 'Nota Transaksi ' + tx.id,
              url: saved.uri,
              dialogTitle: 'Buka atau Kirim Nota PDF'
            });
          } else {
            showMsg('PDF dibuat: ' + saved.uri);
          }
        } else {
          window.location.href = doc.output('datauristring');
        }
      } catch (err) {
        showMsg('Error PDF: ' + (err.message || err));
      } finally {
        newPdfBtn.textContent = '📄 Simpan PDF';
        newPdfBtn.disabled = false;
      }
    });
  }

  const oldWaBtn = document.getElementById('btn-copy-wa');
  if (oldWaBtn) {
    const newShareBtn = oldWaBtn.cloneNode(true);
    oldWaBtn.parentNode.replaceChild(newShareBtn, oldWaBtn);
    newShareBtn.addEventListener('click', () => {
      const pdfBtn = document.getElementById('btn-print-receipt');
      if (pdfBtn) pdfBtn.click();
    });
  }
})();
