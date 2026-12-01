(function() {
  const STORE_KEY = 'kasirku_store_profile';
  let lastCurrentTx = null;

  function getStoreProfile() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || {
        name: 'KASIRKU POS',
        address: '',
        phone: '',
        footer: 'Terima kasih telah berbelanja!',
        logo: ''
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
    if (typeof origShowReceipt === 'function') {
      origShowReceipt(tx);
    }
    const profile = getStoreProfile();
    const receiptBox = document.getElementById('receipt-content');
    if (!receiptBox) return;

    const logoHtml = profile.logo
      ? `<img src="${profile.logo}" style="max-height:60px;max-width:140px;margin:0 auto 6px;display:block;object-fit:contain;">`
      : '';
    const addrHtml = profile.address ? `<small style="display:block;color:#444;">${profile.address.replace(/\n/g, '<br>')}</small>` : '';
    const phoneHtml = profile.phone ? `<small style="display:block;color:#444;">Telp/WA: ${profile.phone}</small>` : '';

    const itemsHtml = tx.items.map(item => `
      <div class="receipt-row">
        <span>${item.name} (${item.qty}x)</span>
        <span>Rp ${(item.price * item.qty).toLocaleString('id-ID')}</span>
      </div>
    `).join('');

    receiptBox.innerHTML = `
      <div class="receipt-center" style="margin-bottom:6px;">
        ${logoHtml}
        <strong style="font-size:15px;">${profile.name || 'KASIRKU POS'}</strong><br/>
        ${addrHtml}
        ${phoneHtml}
        <div style="margin-top:6px;border-top:1px dashed #ccc;padding-top:4px;">
          <small>${tx.dateFormatted}</small><br/>
          <small>No: ${tx.id}</small>
        </div>
      </div>
      <div class="receipt-divider"></div>
      ${itemsHtml}
      <div class="receipt-divider"></div>
      <div class="receipt-row"><strong>TOTAL</strong><strong>Rp ${tx.total.toLocaleString('id-ID')}</strong></div>
      <div class="receipt-row"><span>Tunai</span><span>Rp ${tx.cash.toLocaleString('id-ID')}</span></div>
      <div class="receipt-row"><span>Kembalian</span><span>Rp ${tx.change.toLocaleString('id-ID')}</span></div>
      <div class="receipt-divider"></div>
      <div class="receipt-center"><small>${profile.footer || 'Terima kasih telah berbelanja!'}</small></div>
    `;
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
      if (tempLogoBase64) {
        previewLogo.src = tempLogoBase64;
        previewLogo.style.display = 'block';
        btnRemoveLogo.style.display = 'inline-block';
      } else {
        previewLogo.style.display = 'none';
        btnRemoveLogo.style.display = 'none';
      }
      modalStore.classList.add('open');
    });
  }

  if (inputLogo) {
    inputLogo.addEventListener('change', (e) => {
      const file = e.target.files.item(0);
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxW = 240;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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
      previewLogo.src = '';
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
      showMsg('Identitas toko berhasil disimpan!');
    });
  }

  const oldPrintBtn = document.getElementById('btn-print-receipt');
  if (oldPrintBtn) {
    const newPdfBtn = oldPrintBtn.cloneNode(true);
    oldPrintBtn.parentNode.replaceChild(newPdfBtn, oldPrintBtn);

    newPdfBtn.addEventListener('click', async () => {
      const receiptEl = document.getElementById('receipt-content');
      if (!receiptEl) return;

      if (typeof html2pdf === 'undefined') {
        showMsg('Library PDF belum siap');
        return;
      }

      const trxId = lastCurrentTx ? lastCurrentTx.id : 'NOTA';
      const filename = `Nota-${trxId}.pdf`;
      newPdfBtn.textContent = '⏳ Memproses...';
      newPdfBtn.disabled = true;

      try {
        const opt = {
          margin: 6,
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: new Array(80, 220), orientation: 'portrait' }
        };

        const dataUri = await html2pdf().set(opt).from(receiptEl).outputPdf('datauristring');
        const base64Data = dataUri.split(',').pop();

        const cap = window.Capacitor;
        if (cap && cap.Plugins && cap.Plugins.Filesystem) {
          const saved = await cap.Plugins.Filesystem.writeFile({
            path: filename,
            data: base64Data,
            directory: 'DOCUMENTS'
          });
          showMsg('PDF tersimpan di Dokumen/' + filename);

          if (cap.Plugins.Share) {
            await cap.Plugins.Share.share({
              title: filename,
              text: 'Nota Transaksi ' + trxId,
              url: saved.uri,
              dialogTitle: 'Buka atau Kirim Nota PDF'
            });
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
