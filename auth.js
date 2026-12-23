
document.addEventListener("DOMContentLoaded", function () {
    const header = document.getElementById("header");
    if (!header) return;

    const slideClasses = ["slide-1", "slide-2", "slide-3", "slide-4"];
    let currentIndex = 0;

    header.classList.add(slideClasses[0]);

    setInterval(function () {
        header.classList.remove(slideClasses[currentIndex]);
        currentIndex = (currentIndex + 1) % slideClasses.length;
        header.classList.add(slideClasses[currentIndex]);
    }, 4000);
});



let tempVouchers = null;
let currentVoucherAmount = 0;

// --- Authentication and Points Logic ---
function switchMode() {
    const title = document.getElementById("modalTitle");
    const submitBtn = document.getElementById("submitBtn");
    const confirmInput = document.getElementById("confirmPassword");
    const toggleText = document.getElementById("toggleText");
    // Dodajemy pobranie elementu oczka (zapewnij się, że to ID jest poprawne w HTML)
    const toggleBtn2 = document.getElementById("toggle-pass2"); 

    const isCurrentlyRegister = title.innerText === "Register";

    if (isCurrentlyRegister) {
        // Przełączamy na "Sign In"
        title.innerText = "Sign In";
        submitBtn.innerText = "Sign In";
        confirmInput.style.display = "none";
        
        // Ukrywamy oczko dla pola potwierdzenia hasła, bo pole jest ukryte
        if (toggleBtn2) toggleBtn2.style.display = "none";
        
        toggleText.innerText = "Don't have an account? Register here.";

    } else {
        // Przełączamy na "Register"
        title.innerText = "Register";
        submitBtn.innerText = "Register";
        confirmInput.style.display = "block";
        
        // Pokazujemy oczko tylko w trybie rejestracji
        if (toggleBtn2) toggleBtn2.style.display = "block";
        
        toggleText.innerText = "Already have an account? Sign In here.";
    }
}

function handleAuthSubmit(event) {
    event.preventDefault();
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;
    const isRegistering = document.getElementById("modalTitle").innerText.toUpperCase() === "REGISTER";

    if (isRegistering) {
        if (localStorage.getItem("user_" + user)) {
            alert("User already exists!");
            return;
        }
        const confirmPass = document.getElementById("confirmPassword").value;
        if (pass !== confirmPass) {
            alert("Passwords do not match!");
            return;
        }

        localStorage.setItem("user_" + user, pass);
        localStorage.setItem("points_" + user, 10);

        alert("Registration successful! You received 10 points.");
        const title = document.getElementById("modalTitle");
        const submitBtn = document.getElementById("submitBtn");
        const confirmGroup = document.getElementById("confirm-group");
        const toggleBtn2 = document.getElementById("toggle-pass2");
        const toggleText = document.getElementById("toggleText");

        // Wymuszamy stan "Log In"
        title.innerText = "LOG IN";
        submitBtn.innerText = "Log In";
        confirmGroup.style.display = "none";
        toggleBtn2.style.visibility = "hidden";
        toggleText.innerText = "Don't have an account? Register";

        // WAŻNE: Nie wywołujemy tu closeLoginModal(), 
        // więc modal powinien zostać otwarty, ale w trybie Logowania.
    }
     else {
        const savedPass = localStorage.getItem("user_" + user);
        if (savedPass && savedPass === pass) {
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("username", user);
            alert("Welcome, " + user + "!");
            closeLoginModal();
            updateHeader();
            const nameInput = document.getElementById("userName");
            if (nameInput) {
                nameInput.value = user;
            }



        } else {
            alert("Invalid username or password!");
        }
    }
}

// --- Points Management ---

function getUserPoints() {
    const user = localStorage.getItem("username");
    if (!user) return 0;
    return parseInt(localStorage.getItem("points_" + user) || 0);
}

// Funkcja do użycia w Twoim systemie rezerwacji:
// Wywołaj: calculateAndAddPoints(kwota_zamowienia);
function calculateAndAddPoints(orderTotal) {
    const pointsToEarn = Math.floor(orderTotal * 0.1); // 10% wydanej kwoty to punkty
    updatePoints(pointsToEarn);
}

function updatePoints(amountChange) {
    const user = localStorage.getItem("username");
    if (!user) return;
    let currentPoints = getUserPoints();
    localStorage.setItem("points_" + user, currentPoints + amountChange);
    updateHeader();
    window.dispatchEvent(new Event('storage'));
}

// --- Menu Management ---

// --- Ulepszona wersja auth.js (Odporna na brakujące elementy) ---

function updateHeader() {
   const isLogged = localStorage.getItem("isLoggedIn") === "true";
    const name = localStorage.getItem("username");

    // PRZENIESIONE TUTAJ: obliczamy punkty niezależnie od statusu logowania
    const points = isLogged ? parseInt(localStorage.getItem("points_" + name) || 0) : 0;

    const authTrigger = document.getElementById("authTrigger");
    const logoutBtn = document.getElementById("logoutBtn");
    const userNameDisplay = document.getElementById("userNameDisplay");
    const authIcon = document.getElementById("auth-icon");
    if (authIcon) {
        if (isLogged) {
            authIcon.innerText = "👤❌";
            authIcon.onclick = logout; // Kliknięcie wywołuje funkcję logout
        } else {
            authIcon.innerText = "👤"; // Zmieniamy ikonę na ludzika
            authIcon.onclick = toggleAuth; // Kliknięcie otwiera modal logowania
        }
    }


    if (isLogged) {
        if (userNameDisplay) userNameDisplay.innerHTML = `👤 ${name} | 💎 <b>${points} pts</b>`;
        if (authTrigger) authTrigger.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = "inline-block";
    } else {
        if (userNameDisplay) userNameDisplay.innerText = "";
        if (authTrigger) authTrigger.style.display = "inline-block";
        if (logoutBtn) logoutBtn.style.display = "none";
    }

    // Teraz to zadziała, bo zmienna 'points' jest zawsze dostępna
    const pointsDisplay = document.getElementById('user-points-display');
    if (pointsDisplay) {
        pointsDisplay.innerText = points;
    }
}

// Reszta Twoich funkcji: switchMode, handleAuthSubmit, logout, itp.
// Nie zmieniaj ich, po prostu doklej to updateHeader na górze.

function logout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("username");
    updateHeader();
    location.reload();
   
}

function toggleLogin() {
    const modal = document.getElementById("loginModal");
    if (modal) modal.style.display = (modal.style.display === "flex") ? "none" : "flex";
}

function closeLoginModal() {
    const modal = document.getElementById("loginModal");
    if (modal) modal.style.display = "none";
}



// Ten kod nasłuchuje zmian w pamięci (localStorage) dokonywanych w innych kartach
window.addEventListener('storage', (event) => {
    // Jeśli zmieniło się logowanie lub punkty, odśwież nagłówek i widok w tej karcie
    if (event.key === 'isLoggedIn' || event.key === 'username' || event.key.startsWith('points_')) {
        console.log("Wykryto zmianę w innej karcie, aktualizuję UI...");
        updateHeader(); // Twoja funkcja aktualizująca nagłówek

        // Jeśli masz też funkcje aktualizujące punkty w systemie rezerwacji:
        if (typeof updateSummary === 'function') {
            updateSummary(); // Jeśli istnieje taka funkcja, odśwież też summary
        }
    }
});

// --- DEDYKOWANE FUNKCJE DLA STRONY GIFT CARDS ---

function openGiftModal(amount) {

    const modal = document.getElementById('gift-payment-modal');
    const amountSpan = document.getElementById('pay-amount');
    currentVoucherAmount = amount;
    if (modal) modal.style.display = 'block';
    if (amountSpan) amountSpan.innerText = amount + ".00 €";
}

function closeGiftModal() {
    const modal = document.getElementById('gift-payment-modal');
    if (modal) modal.style.display = 'none';

    // Reset stanu formularza przy zamknięciu
    const statusText = document.getElementById('status-text');
    if (statusText) statusText.innerText = "Click below to simulate payment";
    const loader = document.getElementById('loading-spinner');
    if (loader) loader.style.display = 'none';
    resetGiftModalUI();
}

function processGiftPayment() {
    const cardNum = document.getElementById('card-number');
    const expiryDate = document.getElementById('card-expiry');
    const cvv = document.getElementById('card-cvv');
    const loader = document.getElementById('loading-spinner');
    const statusText = document.getElementById('status-text');
    const errorDiv = document.getElementById('payment-error');
    const cardNameInput = document.getElementById('card-name');

    if (errorDiv) errorDiv.style.display = "none";

    if (!cardNameInput || cardNameInput.value.trim().length < 3) {
        if (errorDiv) {
            errorDiv.innerText = "Error: Please enter Cardholder Name (min. 3 characters).";
            errorDiv.style.display = "block";
        }
        return;
    }


    if (errorDiv) errorDiv.style.display = "none";

    const showError = (msg) => {
        if (errorDiv) {
            errorDiv.innerText = "Error: " + msg;
            errorDiv.style.display = "block";
        }
    };

    // Walidacja
    if (!cardNum || cardNum.value.length !== 5) { showError("Please enter a valid 5-digit card number."); return; }
    if (!expiryDate || expiryDate.value.length !== 5 || !expiryDate.value.includes('/')) { showError("Please enter a valid expiry date (MM/YY)."); return; }

    const [month, year] = expiryDate.value.split('/').map(Number);
    if (isNaN(month) || month < 1 || month > 12) { showError("Please enter a valid month (01-12)."); return; }

    const now = new Date();
    const expiryDateObj = new Date(2000 + year, month - 1);
    const minValidDate = new Date(now.getFullYear(), now.getMonth() + 2);
    if (expiryDateObj < minValidDate) { showError("Card expired or expires too soon-2 months required."); return; }
    if (!cvv || cvv.value.length !== 3) { showError("Please enter a valid 3-digit CVV."); return; }

    // Procesowanie
    if (loader) loader.style.display = 'block';
    const giftModal = document.getElementById('gift-payment-modal');
    if (giftModal) giftModal.style.display = 'none';
    if (statusText) statusText.innerText = "Processing payment...";

    setTimeout(() => {
        if (loader) loader.style.display = 'none';

        // 1. GENEROWANIE DANYCH VOUCHERA
        const code = 'GC ' + Math.floor(1000 + Math.random() * 9000);
        const voucherData = {
            code: code,
            value: currentVoucherAmount,
            used: false
        };

        // 2. ZAPIS DO LOCALSTORAGE
        let myVouchers = JSON.parse(localStorage.getItem('myVouchers') || '[]');
        myVouchers.push(voucherData);
        localStorage.setItem('myVouchers', JSON.stringify(myVouchers));
        let voucherResultShown = false;

        const renderVoucherResult = function () {
            if (voucherResultShown) return;
            voucherResultShown = true;

            resetGiftModalUI();
            closeGiftModal();
            downloadVoucherFile(code, currentVoucherAmount);
            showVoucherConfirmation(code, currentVoucherAmount);
        };

        document.addEventListener('click', function onCloseGiftPayment(e) {
            const closeBtn = e.target && e.target.closest('#mp-payment-close-btn');
            if (!closeBtn) return;
            document.removeEventListener('click', onCloseGiftPayment, true);
            setTimeout(renderVoucherResult, 50);
        }, true);

        setTimeout(function () {
            if (!document.getElementById('mp-payment-close-btn') && !voucherResultShown) {
                renderVoucherResult();
            }
        }, 2500);
       

      
     

 
        
    }, 1500);
}

function resetGiftModalUI() {
    // 1. Czyszczenie pól tekstowych i karty
    const cardName = document.getElementById('card-name');
    if (cardName) cardName.value = '';

    const cardNum = document.getElementById('card-number');
    if (cardNum) cardNum.value = '';

    const cardExpiry = document.getElementById('card-expiry');
    if (cardExpiry) cardExpiry.value = '';

    const cardCvv = document.getElementById('card-cvv');
    if (cardCvv) cardCvv.value = '';

    // 2. Ukrycie komunikatów błędów
    const errorDiv = document.getElementById('payment-error');
    if (errorDiv) errorDiv.style.display = 'none';

    // 3. Przywrócenie widoczności formularza i przycisków (gdyby były ukryte po poprzedniej akcji)
    const cardForm = document.getElementById('card-form-wrapper');
    if (cardForm) cardForm.style.display = 'block';

    const payBtn = document.getElementById('pay-btn');
    if (payBtn) payBtn.style.display = 'inline-block';

    const cancelBtn = document.getElementById('cancel-pay-btn');
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    // 4. Reset statusu tekstowego na domyślny
    const statusText = document.getElementById('status-text');
    if (statusText) {
        statusText.style.display = 'block';
        statusText.innerHTML = "Click below to simulate payment";
    }
}







function downloadVoucherFile(code, amount) {
    const textContent = `MOVIE PLANET VOUCHER\n--------------------\nValue: ${amount} EUR\nCode: ${code}\n--------------------\nKeep this code safe for your next booking!`;
    const blob = new Blob([textContent], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Voucher_${code}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function showVoucherConfirmation(voucherCode, voucherValue) {
    const codeEl = document.getElementById('voucher-result-code');
    const valueEl = document.getElementById('voucher-result-value');
    const overlay = document.getElementById('voucher-result-overlay');

    if (codeEl) codeEl.textContent = voucherCode;
    if (valueEl) valueEl.textContent = `${Number(voucherValue).toFixed(2)} €`;
    if (overlay) overlay.style.display = 'flex';
}






function clearPaymentError() {
    const errorDiv = document.getElementById('payment-error');
    if (errorDiv) {
        errorDiv.style.display = "none";
    }
}




// 2. Automatyczna kreska w dacie
const cardExpiry = document.getElementById('card-expiry');
if (cardExpiry) {
    cardExpiry.addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 2) {
            e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
        } else {
            e.target.value = value;
        }
    });
}

function togglePass() {
    // Sprawdzamy, które pole aktualnie kliknięto
    // Używamy event.target, aby wiedzieć, który przycisk wywołał funkcję
    const clickedBtn = event.target;

    // Jeśli kliknięto górny przycisk (toggle-pass) -> steruj 'password'
    if (clickedBtn.id === 'toggle-pass') {
        const field = document.getElementById('password');
        field.type = (field.type === 'password') ? 'text' : 'password';
    }
    // Jeśli kliknięto dolny przycisk (toggle-pass2) -> steruj 'confirmPassword'
    else if (clickedBtn.id === 'toggle-pass2') {
        const field = document.getElementById('confirmPassword');
        field.type = (field.type === 'password') ? 'text' : 'password';
    }
}

// ==========================================
// SYSTEM CZŁONKOSTWA (MOVIE PLANET MEMBERSHIP)
// ==========================================

let selectedMemberPlan = {
    price: 0,
    discount: 0,
    months: 0
};

function openMemberModal(price, discount, months) {
    selectedMemberPlan = { price: price, discount: discount, months: months };

    membershipResultShown = false;

    resetMemberModalUI();

    const amountSpan = document.getElementById('pay-amount');
    if (amountSpan) amountSpan.innerText = price.toFixed(2) + " €";

    const planInfo = document.getElementById('member-plan-info');
    if (planInfo) {
        planInfo.innerText = `${months}-Month Plan (${discount}% Discount on all bookings)`;
    }

    const modal = document.getElementById('member-payment-modal');
    if (modal) modal.style.display = 'flex';
}

function closeMemberModal() {
    const modal = document.getElementById('member-payment-modal');
    if (modal) modal.style.display = 'none';
    resetMemberModalUI();
}

function resetMemberModalUI() {
    const fields = ['card-name', 'card-number', 'card-expiry', 'card-cvv'];
    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    const errorDiv = document.getElementById('payment-error');
    if (errorDiv) errorDiv.style.display = 'none';

    const cardForm = document.getElementById('card-form-wrapper');
    if (cardForm) cardForm.style.display = 'block';

    const payBtn = document.getElementById('pay-btn');
    if (payBtn) payBtn.style.display = 'inline-block';

    const cancelBtn = document.getElementById('cancel-pay-btn');
    if (cancelBtn) {
        cancelBtn.style.display = 'inline-block';
        cancelBtn.innerText = 'Cancel';
        cancelBtn.style.margin = '';
        if (cancelBtn.parentNode) {
            cancelBtn.parentNode.style.flexWrap = '';
            cancelBtn.parentNode.style.justifyContent = '';
            const prevCard = cancelBtn.parentNode.querySelector('[data-mp-member-card="1"]');
            if (prevCard) prevCard.remove();
        }

    }

    const loader = document.getElementById('loading-spinner');
    if (loader) loader.style.display = 'none';

    const statusText = document.getElementById('status-text');
    if (statusText) {
        statusText.style.display = 'block';
        statusText.innerHTML = "Click below to simulate payment";
    }
}

// Generator unikalnego numeru członkostwa (sprawdza, czy kod już nie istnieje)
function generateUniqueMembershipCode(existingList) {
    let code;
    let isDuplicate = true;
    let attempts = 0;

    // Opcjonalnie pobieramy też zwykłe vouchery, żeby kody nigdzie nie kolidowały
    const giftVouchers = JSON.parse(localStorage.getItem('moviePlanetVouchers')) || [];

    while (isDuplicate && attempts < 8999) {
        code = 'MB ' + Math.floor(1000 + Math.random() * 9000); // np. MB 5521 // 4 cyfry: 1000 - 9999
        const inMemberships = existingList.some(item => String(item.code) === code);
        const inGifts = giftVouchers.some(item => String(item.code) === code);
        isDuplicate = inMemberships || inGifts;
        attempts++;
    }

    return code;
}
function downloadMembershipTxt(data) {
    const content = [
        "==========================================",
        "       MOVIE PLANET - MEMBERSHIP PASS     ",
        "==========================================",
        `Status:        Activated`,
        `Membership ID: ${data.code}`,
        `Cardholder:    ${data.holderName}`,
        `Discount:      ${data.discountPercent}% (${data.durationMonths} months)`,
        `Plan Value:    ${Number(data.paidAmount).toFixed(2)} €`,
        `Generated:     ${data.createdFormatted}`,
        `Valid Until:   ${data.expiryFormatted}`,
        "=========================================="
    ].join("\r\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `MoviePlanet-Membership-${data.code}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}






function processMemberPayment() {
    const cardNameInput = document.getElementById('card-name');
    const cardNum = document.getElementById('card-number');
    const expiryDate = document.getElementById('card-expiry');
    const cvv = document.getElementById('card-cvv');
    const errorDiv = document.getElementById('payment-error');
    const loader = document.getElementById('loading-spinner');
    const statusText = document.getElementById('status-text');

    if (errorDiv) errorDiv.style.display = "none";

    // Walidacja danych karty
    if (!cardNameInput || cardNameInput.value.trim().length < 3) {
        if (errorDiv) {
            errorDiv.innerText = "Error: Please enter Cardholder Name (min. 3 characters).";
            errorDiv.style.display = "block";
        }
        return;
    }

    if (!cardNum || cardNum.value.length < 5) {
        if (errorDiv) {
            errorDiv.innerText = "Error: Please enter a valid 5-digit card number.";
            errorDiv.style.display = "block";
        }
        return;
    }

    if (!expiryDate || expiryDate.value.length < 4) {
        if (errorDiv) {
            errorDiv.innerText = "Error: Please enter a valid Expiry Date.";
            errorDiv.style.display = "block";
        }
        return;
    }

    if (!cvv || cvv.value.length < 3) {
        if (errorDiv) {
            errorDiv.innerText = "Error: Please enter a valid 3-digit CVV.";
            errorDiv.style.display = "block";
        }
        return;
    }

    // Symulacja przetwarzania płatności
    if (loader) loader.style.display = 'block';
    const memberModal = document.getElementById('member-payment-modal');
    if (memberModal) memberModal.style.display = 'none';
    if (statusText) statusText.innerText = "Processing membership activation...";
    document.getElementById('pay-btn').style.display = 'none';

    setTimeout(() => {
        if (loader) loader.style.display = 'none';

        // Pobranie dotychczasowej bazy członkostw
        let memberships = JSON.parse(localStorage.getItem('moviePlanetMemberships')) || [];

        // Wygenerowanie unikalnego numeru
        const uniqueCode = generateUniqueMembershipCode(memberships);

        // Obliczenie daty zakupu oraz daty ważności
        const now = new Date();
        const expiry = new Date();
        expiry.setMonth(expiry.getMonth() + selectedMemberPlan.months);

        const newMembership = {
            code: uniqueCode,
            holderName: cardNameInput.value.trim(),
            discountPercent: selectedMemberPlan.discount,
            durationMonths: selectedMemberPlan.months,
            paidAmount: selectedMemberPlan.price,       // zapłacona kwota (50, 100 lub 200 €)
            remainingValue: selectedMemberPlan.price,   // wartość początkowa / saldo
            createdAt: now.toISOString(),               // dokładna data i godzina wygenerowania
            expiresAt: expiry.toISOString(),            // data wygaśnięcia członkostwa
            active: true
        };

        memberships.push(newMembership);
        localStorage.setItem('moviePlanetMemberships', JSON.stringify(memberships));

        const createdFormatted = now.toLocaleString([], {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
       




        let membershipResultShown = false;

        const renderMembershipResult = function () {
            if (membershipResultShown) return;
            membershipResultShown = true;
            const memberModal = document.getElementById('member-payment-modal');
            if (memberModal) memberModal.style.display = 'block';

            const expiryFormatted = expiry.toLocaleDateString();
            downloadMembershipTxt({
                ...newMembership,
                createdFormatted: createdFormatted,
                expiryFormatted: expiryFormatted
            });

            // Ukrycie formularza i wyświetlenie wygenerowanej karty członkowskiej
            const cardForm = document.getElementById('card-form-wrapper');
            if (cardForm) cardForm.style.display = 'none';

            const cancelBtn = document.getElementById('cancel-pay-btn');
            if (cancelBtn) cancelBtn.innerText = 'Close';

            if (statusText) {
                statusText.innerHTML = `
      <div style="background: rgba(255, 165, 0, 0.12); border: 1px solid #ffa500; padding: 12px; border-radius: 8px; margin-top: 8px; text-align: left;">
        <p style="color: #4caf50; font-weight: bold; margin: 0 0 8px 0; text-align: center;">✓ Membership Activated!</p>
        <div style="text-align: center; margin-bottom: 10px;">
          <span style="font-size: 12px; color: #ddd; display: block;">Your 4-Digit Membership ID:</span>
          <strong style="font-size: 22px; color: #ffa500; letter-spacing: 3px;">${uniqueCode}</strong>
        </div>
        <div style="font-size: 12px; color: #ddd; line-height: 1.6; border-top: 1px solid rgba(255, 165, 0, 0.25); padding-top: 8px;">
          <div><strong>Discount:</strong> ${newMembership.discountPercent}% (${newMembership.durationMonths} months)</div>
          <div><strong>Plan Value:</strong> ${newMembership.paidAmount.toFixed(2)} €</div>
          <div><strong>Generated:</strong> ${createdFormatted}</div>
          <div><strong>Valid Until:</strong> ${expiryFormatted}</div>
        </div>
      </div>
    `;
            } else if (cancelBtn && cancelBtn.parentNode) {
                const existingCard = cancelBtn.parentNode.querySelector('[data-mp-member-card="1"]');
                if (!existingCard) {
                    cancelBtn.parentNode.style.flexWrap = 'wrap';
                    cancelBtn.parentNode.style.justifyContent = 'center';

                    const cardBox = document.createElement('div');
                    cardBox.setAttribute('data-mp-member-card', '1');
                    cardBox.style.width = '100%';
                    cardBox.style.flexBasis = '100%';
                    cardBox.innerHTML = `
        <div style="background: rgba(255, 165, 0, 0.12); border: 1px solid #ffa500; padding: 12px; border-radius: 8px; margin: 10px 0 12px 0; text-align: left;">
          <p style="color: #4caf50; font-weight: bold; margin: 0 0 8px 0; text-align: center;">✓ Membership Activated!</p>
          <div style="text-align: center; margin-bottom: 10px;">
            <span style="font-size: 12px; color: #ddd; display: block;">Your 4-Digit Membership ID:</span>
            <strong style="font-size: 22px; color: #ffa500; letter-spacing: 3px;">${uniqueCode}</strong>
          </div>
          <div style="font-size: 12px; color: #ddd; line-height: 1.6; border-top: 1px solid rgba(255, 165, 0, 0.25); padding-top: 8px;">
            <div><strong>Discount:</strong> ${newMembership.discountPercent}% (${newMembership.durationMonths} months)</div>
            <div><strong>Plan Value:</strong> ${newMembership.paidAmount.toFixed(2)} €</div>
            <div><strong>Generated:</strong> ${createdFormatted}</div>
            <div><strong>Valid Until:</strong> ${expiryFormatted}</div>
          </div>
        </div>
      `;

                    cancelBtn.style.display = 'block';
                    cancelBtn.style.margin = '4px auto 0 auto';
                    cancelBtn.parentNode.insertBefore(cardBox, cancelBtn);
                }
            }
        };

        document.addEventListener('click', function onClosePaymentModal(e) {
            const closeBtn = e.target && e.target.closest('#mp-payment-close-btn');
            if (!closeBtn) return;
            document.removeEventListener('click', onClosePaymentModal, true);
            setTimeout(renderMembershipResult, 50);
        }, true);

        setTimeout(function () {
            if (!document.getElementById('mp-payment-close-btn') && !membershipResultShown) {
                renderMembershipResult();
            }
        }, 2500);







    }, 1200);
}

(function () {
    if (window.__customAlertInstalled) return;
    window.__customAlertInstalled = true;

    const queue = [];
    let isOpen = false;
    let overlay = null;
    let messageEl = null;
    let okBtn = null;

    function ensureModal() {
        if (overlay) return;

        overlay = document.createElement('div');
        overlay.id = 'mp-custom-alert-overlay';
        overlay.style.cssText = [
            'position:fixed',
            'inset:0',
            'background:rgba(0,0,0,0.72)',
            'display:none',
            'align-items:center',
            'justify-content:center',
            'z-index:999999',
            'padding:18px'
        ].join(';');

        const box = document.createElement('div');
        box.style.cssText = [
            'background:#0f1f14',
            'color:#f3f4f6',
            'border:2px solid rgba(255,255,255,0.9)',
            'border-radius:28px',
            'max-width:440px',
            'width:100%',
            'padding:24px 28px',
            'box-shadow:0 14px 36px rgba(0,0,0,0.7)',
            'font-family:inherit',
            'text-align:center'
        ].join(';');

        const title = document.createElement('div');
        title.textContent = 'Movie Planet';
        title.style.cssText = 'font-weight:700;font-size:18px;color:#fbbf24;margin-bottom:12px;';

        messageEl = document.createElement('div');
        messageEl.style.cssText = [
            'white-space:pre-line',
            'text-align:center',
            'font-size:14px',
            'line-height:1.5',
            'margin-bottom:18px'
        ].join(';');

        okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.textContent = 'OK';
        okBtn.style.cssText = [
            'background:#d97706',
            'color:#ffffff',
            'border:1px solid rgba(255,255,255,0.45)',
            'border-radius:999px',
            'padding:8px 28px',
            'font-weight:700',
            'font-size:14px',
            'cursor:pointer'
        ].join(';');

        okBtn.addEventListener('click', closeCurrent);

        box.appendChild(title);
        box.appendChild(messageEl);
        box.appendChild(okBtn);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    function showNext() {
        if (isOpen || queue.length === 0) return;
        ensureModal();
        isOpen = true;
        messageEl.textContent = queue.shift();
        overlay.style.display = 'flex';
        okBtn.focus();
    }

    function closeCurrent() {
        if (!overlay) return;
        overlay.style.display = 'none';
        isOpen = false;
        if (queue.length > 0) {
            showNext();
        }
    }

    window.alert = function (msg) {
        queue.push(String(msg ?? ''));
        if (document.body) {
            showNext();
        } else {
            document.addEventListener('DOMContentLoaded', showNext, { once: true });
        }
    };
})();

function clearBalanceResult() {
    const resultDiv = document.getElementById('balanceResult');
    if (resultDiv) resultDiv.textContent = '';
}

function checkCardBalance() {
    const input = document.getElementById('balanceCodeInput');
    const resultDiv = document.getElementById('balanceResult');
    if (!input || !resultDiv) return;

    const normalize = (val) => String(val || '').replace(/\s+/g, '').trim().toUpperCase();
    const targetCode = normalize(input.value);

    if (!targetCode) {
        resultDiv.style.color = '#ff6b6b';
        resultDiv.textContent = 'Please enter a Gift Card or Membership code.';
        return;
    }

    // 1. Sprawdź członkostwa (moviePlanetMemberships)
    let memberships = [];
    try {
        memberships = JSON.parse(localStorage.getItem('moviePlanetMemberships') || '[]');
    } catch (e) {
        memberships = [];
    }

    const foundMember = Array.isArray(memberships)
        ? memberships.find(m => m && normalize(m.code || m.id || m.number) === targetCode)
        : null;

    if (foundMember) {
        const balance = Number(foundMember.remainingValue ?? foundMember.paidAmount ?? 0).toFixed(2);
        const discount = foundMember.discountPercent ? `${foundMember.discountPercent}% off` : '';
        const expiry = foundMember.expiresAt ? new Date(foundMember.expiresAt).toLocaleDateString() : '';

        resultDiv.style.color = '#4cd137';
        resultDiv.innerHTML =
            `Membership <span style="color:#ffcc00;">${foundMember.code}</span>` +
            (foundMember.holderName ? ` (${foundMember.holderName})` : '') +
            ` — Balance: <span style="color:#ffcc00;">€${balance}</span>` +
            (discount ? ` • ${discount}` : '') +
            (expiry ? ` • Valid until ${expiry}` : '');
        return;
    }

    // 2. Sprawdź vouchery / gift cards (klucz 'myVouchers' na pierwszym miejscu)
    const voucherKeys = ['myVouchers', 'moviePlanetVouchers', 'giftCards', 'vouchers'];
    let allVouchers = [];
    for (const key of voucherKeys) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(parsed)) allVouchers = allVouchers.concat(parsed);
        } catch (e) { }
    }

    const foundVoucher = allVouchers.find(v => {
        if (!v) return false;
        if (typeof v === 'string') return normalize(v) === targetCode;
        return normalize(
            v.code || v.voucherCode || v.giftCode || v.id || v.number || v.cardNumber
        ) === targetCode;
    });

    if (foundVoucher) {
        const displayCode =
            typeof foundVoucher === 'string'
                ? foundVoucher
                : (foundVoucher.code || foundVoucher.voucherCode || foundVoucher.giftCode || foundVoucher.number || input.value.trim());

        const rawBalance =
            typeof foundVoucher === 'object'
                ? (foundVoucher.remainingValue ?? foundVoucher.balance ?? foundVoucher.amount ?? foundVoucher.value ?? foundVoucher.price ?? 0)
                : 0;

        const balance = Number(rawBalance).toFixed(2);

        resultDiv.style.color = '#4cd137';
        resultDiv.innerHTML =
            `Gift Card / Voucher <span style="color:#ffcc00;">${displayCode}</span> — Balance: <span style="color:#ffcc00;">€${balance}</span>`;
        return;
    }

    resultDiv.style.color = '#ff6b6b';
    resultDiv.textContent = 'Code not found in local storage. Check the number and try again.';
}



        document.addEventListener('DOMContentLoaded', () => {
            const payBtn = document.getElementById('pay-btn');
    if (!payBtn) return;

            payBtn.addEventListener('click', () => {
                const amount = typeof currentVoucherAmount !== 'undefined' ? currentVoucherAmount : '';
    if (typeof showPaymentProcessing === 'function') {
        showPaymentProcessing(amount);
                }
            }, true);
        });


document.addEventListener('click', function (event) {
    var btn = event.target.closest('#pay-btn');
    if (!btn) return;

    var overlay = document.getElementById('mp-payment-overlay');
    var amountBox = document.getElementById('mp-payment-amount');
    var payAmountSpan = document.getElementById('pay-amount');
    var errorDiv = document.getElementById('payment-error');

    if (!overlay) return;

    var box = overlay.firstElementChild;
    var spinner = overlay.querySelector('[id*="spinner"], [style*="animation"]');
    var statusBox = document.getElementById('mp-payment-status');

    if (!statusBox) {
        var divs = overlay.querySelectorAll('div');
        for (var i = 0; i < divs.length; i++) {
            if (divs[i].children.length === 0 && /processing|payment successful/i.test(divs[i].textContent)) {
                statusBox = divs[i];
                break;
            }
        }
    }

    // Tworzymy zielony przycisk wzorowany na Seats.html (jeśli jeszcze go nie ma)
    var closeBtn = document.getElementById('mp-payment-close-btn');
    if (!closeBtn && box) {
        closeBtn = document.createElement('button');
        closeBtn.id = 'mp-payment-close-btn';
        closeBtn.type = 'button';
        closeBtn.textContent = 'Close & View Gift Card';
        closeBtn.style.cssText = 'display:none; margin:16px auto 0; padding:10px 22px; background:#2e7d32; color:#ffffff; border:none; border-radius:6px; font-size:15px; font-weight:700; cursor:pointer;';
        closeBtn.addEventListener('click', function () {
            overlay.style.display = 'none';
        });
        box.appendChild(closeBtn);
    }

    setTimeout(function () {
        if (errorDiv && errorDiv.style.display === 'block') return;

        if (amountBox) {
            var val = payAmountSpan ? payAmountSpan.textContent.trim() : '';
            amountBox.textContent = val ? 'Amount to pay: ' + val : '';
        }
        if (statusBox) {
            statusBox.style.color = '#dce9e0';
            statusBox.style.fontWeight = '400';
            statusBox.textContent = 'Processing payment...';
        }
        if (spinner) spinner.style.display = 'block';
        if (closeBtn) closeBtn.style.display = 'none';

        overlay.style.display = 'flex';
        if (box) {
            var walkerStart = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
            var nodeStart;
            while ((nodeStart = walkerStart.nextNode())) {
                if (/amount paid/i.test(nodeStart.nodeValue)) {
                    nodeStart.nodeValue = nodeStart.nodeValue.replace(/amount paid/i, 'Amount to pay');
                }
            }
        }

        // Po 1,5 s stan końcowy dokładnie jak na Seats.html
        setTimeout(function () {
            if (spinner) spinner.style.display = 'none';
            if (statusBox) {
                statusBox.style.color = '#ffffff';
                statusBox.style.fontWeight = '700';
                statusBox.textContent = 'PAYMENT SUCCESSFUL';
            }
            if (closeBtn) closeBtn.style.display = 'inline-block';

            if (box) {
                var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
                var node;
                while ((node = walker.nextNode())) {
                    if (/amount to pay/i.test(node.nodeValue)) {
                        node.nodeValue = node.nodeValue.replace(/amount to pay/i, 'Amount paid');
                    }
                }
            }

        }, 1500);
       
        
    }, 30);
});


(function () {
  document.addEventListener('click', function (event) {
    const trigger = event.target.closest('button, a, [role="button"]');
    if (!trigger) return;

    const label = (trigger.textContent || '').trim().toLowerCase();
    const isBuyAction =
      trigger.id === 'pay-btn' ||
      label.indexOf('buy membership') !== -1 ||
      label.indexOf('pay now') !== -1;

    if (isBuyAction && trigger.id !== 'pay-btn') {
      document.querySelectorAll('[data-mp-member-card="1"]').forEach(function (card) {
        card.remove();
      });
    }
  }, true);
})();

//Dublin- Cork-buttom service//

function toggleReadMore(button) {
    const descriptionContainer =
        button.closest('.movie-description') ||
        button.closest('.movie-booking-description') ||
        button.closest('.movie1');

    if (!descriptionContainer) return;

    const moreText = descriptionContainer.querySelector('.more-text');
    if (!moreText) return;

    if (moreText.style.display === "none" || moreText.style.display === "") {
        moreText.style.display = "inline";
        button.textContent = "Read Less";
    } else {
        moreText.style.display = "none";
        button.textContent = "Read More";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    // 1. Pobieramy parametry z linku URL
    const urlParams = new URLSearchParams(window.location.search);
    const movieTitle = urlParams.get('movie');
    const movieTime = urlParams.get('time');
    const moviePrice = urlParams.get('price') || "15.00"; // domyślna cena jeśli brak

    // 2. Łapiemy nasz element select z HTML
    const movieSelect = document.getElementById('movie-select');

    if (movieTitle && movieTime && movieSelect) {
        // Czyścimy CAŁKOWICIE wszystkie stare opcje, które były wpisane na sztywno w HTML
        movieSelect.innerHTML = '';

        // Tworzymy opcję na DZISIAJ (Today) z klikniętą godziną
        const todayOptionText = `${movieTitle} - Today, ${movieTime} (${moviePrice} €)`;
        const todayOption = document.createElement('option');
        todayOption.value = `${movieTitle} - Today - ${movieTime}`;
        todayOption.textContent = todayOptionText;
        todayOption.selected = true; // Ta opcja będzie od razu wyświetlona jako wybrana
        movieSelect.appendChild(todayOption);

        // Chciałeś też mieć opcję na JUTRO (Tomorrow) z tą samą godziną? Dorzucamy ją poniżej:
        const tomorrowOptionText = `${movieTitle} - Tomorrow, ${movieTime} (${moviePrice} €)`;
        const tomorrowOption = document.createElement('option');
        tomorrowOption.value = `${movieTitle} - Tomorrow - ${movieTime}`;
        tomorrowOption.textContent = tomorrowOptionText;
        movieSelect.appendChild(tomorrowOption);

        // Wywołujemy zdarzenie zmiany, na wypadek gdyby inne skrypty zliczały cenę foteli
        movieSelect.dispatchEvent(new Event('change'));
    }
});

//HEADER CHANGE//

function toggleNavMenu() {
  const navMenu = document.querySelector('#Nemo .nav-menu');
  const icon = document.getElementById('nav-toggle-icon');

  if (!navMenu) return;

  navMenu.classList.toggle('open');

  if (icon) {
    const isOpen = navMenu.classList.contains('open');
    icon.setAttribute('name', isOpen ? 'close-outline' : 'menu-outline');
  }
}




