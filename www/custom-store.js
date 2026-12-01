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
      setTimeout(() => toast.classList.remove('show'), 3000);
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
        <div style="flex:1;">
          <div style="font-size:15px;font-weight:800;color:#1b5e20;">${profile.name || 'KASIRKU POS'}</div>
          ${addrHtml}${phoneHtml}
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;padding:8px 10px;border-radius:6px;margin-bottom:10px;border:1px solid #e2e8f0;">
        <div>
          <div style="font-size:10px;color:#64748b;">NO. NOTA</div>
          <div style="font-size:12px;font-weight:700;">${tx.id}</div>
          <div style="font-size:10px;color:#64748b;">${tx.dateFormatted}</div>
        </div>
        <div style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:800;">LUNAS</div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
        <thead><tr style="background:#1b5e20;color:#fff;font-size:11px;">
          <th style="padding:6px;text-align:left;">ITEM</th><th style="padding:6px 4px;text-align:center;">QTY</th><th style="padding:6px;text-align:right;">JUMLAH</th>
        </tr></thead>
        <tbody>${itemsRowsHtml}</tbody>
      </table>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;margin-bottom:6px;">
          <span style="font-size:13px;font-weight:800;">TOTAL BAYAR</span>
          <span style="font-size:15px;font-weight:800;color:#1b5e20;">Rp ${tx.total.toLocaleString('id-ID')}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;"><span>Tunai</span><b>Rp ${tx.cash.toLocaleString('id-ID')}</b></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;"><span>Kembalian</span><b>Rp ${tx.change.toLocaleString('id-ID')}</b></div>
      </div>
      <div style="text-align:center;border-top:1px dashed #cbd5e1;padding-top:8px;">
        <div style="font-size:11px;font-weight:600;color:#334155;">${profile.footer || 'Terima kasih telah berbelanja!'}</div>
      </div>`;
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
          const scale = Math.min(1, 240 / img.width);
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
      const receiptEl = document.getElementById('receipt-content');
      if (!receiptEl || typeof html2pdf === 'undefined') return;
      const trxId = lastCurrentTx ? lastCurrentTx.id : 'NOTA';
      const filename = `Nota-${trxId}.pdf`;
      newPdfBtn.textContent = '⏳ Memproses...';
      newPdfBtn.disabled = true;
      try {
        const opt = {
          margin: 5, filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: new Array(105, 180), orientation: 'portrait' }
        };
        const dataUri = await html2pdf().set(opt).from(receiptEl).outputPdf('datauristring');
        const base64Data = dataUri.split(',').pop();
        const cap = window.Capacitor;
        if (cap && cap.Plugins && cap.Plugins.Filesystem) {
          const saved = await cap.Plugins.Filesystem.writeFile({ path: filename, data: base64Data, directory: 'DOCUMENTS' });
          showMsg('Tersimpan di Dokumen/' + filename);
          if (cap.Plugins.Share) {
            await cap.Plugins.Share.share({ title: filename, url: saved.uri, dialogTitle: 'Buka atau Kirim Nota PDF' });
          }
        } else {
          html2pdf().set(opt).from(receiptEl).save();
        }
      } catch (err) {
        showMsg('Gagal PDF: ' + (err.message || err));
      } finally {
        newPdfBtn.textContent = '📄 Simpan PDF';
        newPdfBtn.disabled = false;
      }
    });
  }
})();
