const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzdPuid3DJ0i92HoPpVHwnvpBwQWIFKvZGUwkkX6AKnQUQUgG9UqbvO4rvnhRF2UYZ_/exec'; // SILA GANTIKAN DENGAN URL WEB APP ANDA

document.addEventListener('DOMContentLoaded', () => {
    // Optionally fetch program list on page load
    // refreshProgram();
});

async function refreshProgram() {
    const btn = document.querySelector('.btn-refresh');
    const icon = btn.querySelector('i');
    const programSelect = document.getElementById('program');
    const originalBtnHTML = btn.innerHTML;

    // Check if URL is provided
    if (APPS_SCRIPT_URL === 'LETAKKAN_URL_WEB_APP_DI_SINI') {
        alert('Sila letakkan Web App URL dalam fail script.js terlebih dahulu.');
        return;
    }

    // Add loading animation
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> LOADING...';
    btn.disabled = true;

    try {
        const response = await fetch(APPS_SCRIPT_URL);
        const result = await response.json();

        if (result.status === 'success') {
            // Clear current options except the placeholder
            programSelect.innerHTML = '<option value="" disabled selected>-- Sila Pilih --</option>';

            // Populate options from Google Drive
            result.data.forEach(sheet => {
                const option = document.createElement('option');
                option.value = sheet.id; // Simpan ID sheet sebagai value supaya backend boleh cari terus
                option.textContent = sheet.name;
                programSelect.appendChild(option);
            });

            // Success effect on the dropdown
            programSelect.style.backgroundColor = '#e8f0fe';
            setTimeout(() => {
                programSelect.style.backgroundColor = 'rgba(13, 110, 253, 0.1)';
            }, 500);
        } else {
            console.error('Error fetching sheets:', result.message);
            alert('Ralat mengambil senarai program. Sila pastikan Apps Script berfungsi dengan betul.');
        }

    } catch (error) {
        console.error('Fetch error:', error);
        alert('Gagal berhubung dengan pangkalan data. Sila semak sambungan internet atau URL Web App.');
    } finally {
        // Reset button
        btn.innerHTML = originalBtnHTML;
        btn.disabled = false;
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const submitBtn = form.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;

    // Validate form
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // Show loading state
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> MENGHANTAR...';
    submitBtn.style.opacity = '0.8';
    submitBtn.disabled = true;

    // Collect data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> BERJAYA DIHANTAR';
            submitBtn.style.backgroundColor = '#198754';
            
            setTimeout(() => {
                form.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.style.backgroundColor = '';
                submitBtn.style.opacity = '1';
                submitBtn.disabled = false;
                document.getElementById('program').style.backgroundColor = 'rgba(13, 110, 253, 0.1)';
            }, 2000);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Submit error:', error);
        alert('Gagal merekod kehadiran. Sila semak sambungan internet anda atau hubungi admin.');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.style.backgroundColor = '';
        submitBtn.style.opacity = '1';
        submitBtn.disabled = false;
    }
}
