
// ==========================================
// GLOBAL VARIABLES
// ==========================================

const $ = id => document.getElementById(id);

const modal = $("modal");
const content = $("content");

let logged = false;
let visible = false;

let balance = 2458050;
let history = [];
let pending = null;

const DEMO_PIN = "123456";


// ==========================================
// CURRENCY FORMAT
// ==========================================

const money = n => (n / 100).toLocaleString(
    "en-IN",
    {
        style: "currency",
        currency: "INR"
    }
);


// ==========================================
// LUCIDE ICONS
// ==========================================

const icons = () => window.lucide?.createIcons();


// ==========================================
// QUICK PAYMENTS
// ==========================================

const payments = [

    ["Scan QR", "scan-qr-code"],

    ["Send Money", "indian-rupee"],

    ["My QR", "qr-code"],

    ["Yono Cash", "banknote"]

];


// ==========================================
// RECENT PAYMENTS
// ==========================================

const recent = [

    ["Anil", "A"],

    ["Rahul", "R"],

    ["Priya", "P"],

    ["New Payee", "+"]

];


// ==========================================
// BANKING SERVICES
// ==========================================

const services = [

    ["Accounts", "landmark"],

    ["Investments", "sprout"],

    ["Loans", "hand-coins"],

    ["History", "history"],

    ["Pay Bills", "receipt-text"],

    ["Cards", "credit-card"],

    ["Insurance", "heart-handshake"],

    ["More", "ellipsis"]

];


// ==========================================
// GENERATE DASHBOARD ICONS
// ==========================================

function tiles(id, items, letters = false) {

    items.forEach(([name, icon], i) => {

        const b = document.createElement("button");

        b.className = "tile";

        b.dataset.action = name;

        b.innerHTML = `

            <span class="tile-icon ${
                id === "payments" && i === 0
                    ? "dark"
                    : ""
            }">

                ${
                    letters
                        ? icon
                        : `<i data-lucide="${icon}"></i>`
                }

            </span>

            <span>${name}</span>

        `;

        $(id).append(b);

    });

}

tiles("payments", payments);

tiles("recent", recent, true);

tiles("services", services);

icons();


// ==========================================
// SCREEN NAVIGATION
// ==========================================

function screen(id) {

    document.querySelectorAll(".screen")
        .forEach(s => {

            s.hidden = s.id !== id;

        });

    window.scrollTo(0, 0);

}


// SPLASH SCREEN

setTimeout(() => {

    screen("login");

}, 1600);


// ==========================================
// CURRENT TIME
// ==========================================

function clock() {

    document.querySelectorAll(".clock")
        .forEach(e => {

            e.textContent =
                new Date().toLocaleTimeString(
                    "en-IN",
                    {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: false
                    }
                );

        });

}

clock();

setInterval(clock, 30000);


// ==========================================
// MODAL FUNCTIONS
// ==========================================

function open(title, html) {

    $("title").textContent = title;

    content.innerHTML = html;

    if (!modal.open) {

        modal.showModal();

    }

    icons();

    content.querySelector("input")?.focus();

}


function close() {

    pending = null;

    modal.close();

}

modal.addEventListener("close", () => {

    pending = null;

});


// ==========================================
// REUSABLE BUTTON
// ==========================================

function button(
    label,
    action = "Close",
    cls = "primary"
) {

    return `

        <button class="${cls}"
                data-action="${action}">

            ${label}

        </button>

    `;

}


// ==========================================
// INFORMATION MODAL
// ==========================================

function info(title, text) {

    open(title, `

        <p>${text}</p>

        ${button("Done")}

    `);

}


// ==========================================
// UPDATE ACCOUNT BALANCE
// ==========================================

function update() {

    $("balance").textContent = visible

        ? money(balance)

        : "₹••••••";


    $("eye").outerHTML = `

        <i id="eye"
           data-lucide="${visible ? "eye" : "eye-off"}">
        </i>

    `;

    icons();

}


// ==========================================
// LOGIN SUCCESS
// ==========================================

function login() {

    logged = true;

    visible = false;

    close();

    update();

    screen("dashboard");

}


// ==========================================
// PIN VERIFICATION
// ==========================================

function pin(title, callback) {

    let attempts = 0;

    open(title, `

        <div class="finger">

            <i data-lucide="lock-keyhole"></i>

        </div>

        <p class="center">

            Enter your 6-digit demo PIN.

        </p>

        <form id="pinForm">

            <input
                class="pin"
                type="password"
                inputmode="numeric"
                maxlength="6"
                pattern="[0-9]{6}"
                placeholder="••••••"
                required
                aria-label="Demo PIN"
                autocomplete="off"
            >

            <p class="notice center">

                Demo PIN: 123456

            </p>

            <p class="error"
               role="alert">
            </p>

            <button class="primary"
                    type="submit">

                Verify

            </button>

            <button class="outline"
                    type="button"
                    data-action="Close">

                Cancel

            </button>

        </form>

    `);


    $("pinForm").onsubmit = e => {

        e.preventDefault();

        const input =
            e.target.querySelector("input");


        if (input.value === DEMO_PIN) {

            e.target.querySelector(
                'button[type="submit"]'
            ).disabled = true;

            callback();

            return;

        }


        attempts++;


        if (attempts === 3) {

            pending = null;

            info(

                "Verification failed",

                "Three incorrect attempts. Request cancelled."

            );

            return;

        }


        e.target.querySelector(".error")
            .textContent =

            `Incorrect PIN. ${3 - attempts} attempts remaining.`;


        input.value = "";

        input.focus();

    };

}


// ==========================================
// SEND MONEY
// ==========================================

function transfer(
    name = "",
    title = "Send Money"
) {

    pending = null;

    open(title, `

        <form id="transfer">

            <label>

                Recipient Name

                <input
                    id="recipient"
                    maxlength="60"
                    placeholder="Enter recipient name"
                    required
                >

            </label>


            <label>

                Amount (₹)

                <input
                    id="amount"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Enter amount"
                    required
                >

            </label>


            <p class="error"
               role="alert">
            </p>


            <button class="primary"
                    type="submit">

                Continue

            </button>


            <button class="outline"
                    type="button"
                    data-action="Close">

                Cancel

            </button>

        </form>

    `);


    $("recipient").value = name;


    $("transfer").onsubmit = e => {

        e.preventDefault();


        const recipient =
            $("recipient").value.trim();


        const amount = Math.round(

            Number($("amount").value) * 100

        );


        if (

            !recipient ||

            !Number.isSafeInteger(amount) ||

            amount < 100

        ) {

            e.target.querySelector(".error")
                .textContent =
                "Enter valid payment details.";

            return;

        }


        pending = {

            recipient,

            amount

        };


        // PAYMENT CONFIRMATION

        open("Confirm Payment", `

            <div class="center">

                <p>You are sending</p>

                <h2>${money(amount)}</h2>

                <p id="payee"></p>

            </div>


            ${button(
                "Confirm Payment",
                "Confirm Payment"
            )}


            ${button(
                "Cancel",
                "Close",
                "outline"
            )}

        `);


        $("payee").textContent =

            "To " + recipient;

    };

}


// ==========================================
// COMPLETE PAYMENT AFTER PIN VERIFICATION
// ==========================================

function pay() {

    if (!pending) return;


    const payment = {

        ...pending

    };


    pin("Enter Transaction PIN", () => {

        pending = null;


        // CHECK AVAILABLE BALANCE

        if (payment.amount > balance) {

            info(

                "Payment Failed",

                "Insufficient demo balance. No money deducted."

            );

            return;

        }


        // DEDUCT AMOUNT

        balance -= payment.amount;


        // SAVE TRANSACTION

        history.unshift({

            ...payment,

            date: new Date().toLocaleString("en-IN")

        });


        update();


        // PAYMENT SUCCESS SCREEN

        open("Payment Successful", `

            <div class="success">

                <i data-lucide="circle-check"></i>

                <h3>Payment Successful</h3>

            </div>


            <div class="center">

                <h2>${money(payment.amount)}</h2>

                <p id="paidTo"></p>

                <p class="notice">

                    Simulated payment only

                </p>

            </div>


            ${button("Done")}


            ${button(
                "View Transactions",
                "History",
                "outline"
            )}

        `);


        $("paidTo").textContent =

            "Transferred to " + payment.recipient;

    });

}


// ==========================================
// SERVICE LIST
// ==========================================

function list(title, items) {

    open(

        title,

        items.map(x =>

            button(x, x, "option")

        ).join("")

    );

}


// ==========================================
// TRANSACTION HISTORY
// ==========================================

function showHistory() {

    open("Transaction History", `

        <div id="entries"></div>

        ${button("Done")}

    `);


    if (!history.length) {

        $("entries").textContent =

            "No transactions yet.";

    }


    history.forEach(t => {

        const row =
            document.createElement("div");

        row.className = "history";


        const a =
            document.createElement("span");

        const b =
            document.createElement("strong");


        a.textContent =

            t.recipient + " · " + t.date;


        b.textContent =

            "−" + money(t.amount);


        row.append(a, b);


        $("entries").append(row);

    });

}


// ==========================================
// CHECK ACCOUNT BALANCE
// ==========================================

function accounts() {

    pin("Verify PIN", () => {

        info(

            "Savings account ••4561",

            "Available demo balance: " + money(balance)

        );

    });

}


// ==========================================
// ALL BUTTON ACTIONS
// ==========================================

function action(a) {

    if (a === "Close") {

        close();

        return;

    }


    // LOGIN SCREEN ACTIONS

    switch (a) {


        // MPIN LOGIN

        case "MPIN":

            pin("Login with MPIN", login);

            return;


        // FINGERPRINT LOGIN

        case "Fingerprint":

            open("Fingerprint Login", `

                <div class="finger">

                    <i data-lucide="fingerprint"></i>

                </div>

                <p class="center">

                    Simulated biometric authentication.

                </p>

                ${button(
                    "Verify Demo Fingerprint",
                    "Demo Login"
                )}

            `);

            return;


        case "Demo Login":

            login();

            return;


        // LOGIN MENU

        case "Menu":

            list("Menu", [

                "Locate Us",

                "Contact Us",

                "Help",

                "Secure Banking",

                "Privacy Policy"

            ]);

            return;


        // HELP AND FORGOT MPIN

        case "Help":

        case "Forgot MPIN":

            info(

                a,

                "For this prototype, use demo MPIN 123456. Real account recovery is not connected."

            );

            return;


        // CONTACT US

        case "Locate Us":

        case "Contact Us":

            info(

                a,

                "For real assistance, use official SBI channels. This independent prototype is not connected to SBI."

            );

            return;


        // SECURITY AND PRIVACY

        case "Secure Banking":

        case "Privacy Policy":

            info(

                a,

                "All banking data is simulated and kept in memory until refresh. Never enter real banking credentials."

            );

            return;

    }


    // DASHBOARD REQUIRES LOGIN

    if (!logged) return;


    switch (a) {


        // SIGN OFF

        case "Sign Off":

            open("Sign Off", `

                <p>

                    Are you sure you want to sign off?

                </p>

                ${button(
                    "Sign Off",
                    "Confirm Sign Off"
                )}

                ${button(
                    "Cancel",
                    "Close",
                    "outline"
                )}

            `);

            break;


        case "Confirm Sign Off":

            logged = false;

            visible = false;

            update();

            close();

            screen("login");

            break;


        // SHOW AND HIDE BALANCE

        case "Reveal":

            if (visible) {

                visible = false;

                update();

            } else {

                pin("Verify PIN", () => {

                    visible = true;

                    update();

                    close();

                });

            }

            break;


        // ALL ACCOUNTS

        case "Accounts":

            accounts();

            break;


        // SEND MONEY

        case "Send Money":

        case "New Payee":

            transfer();

            break;


        // RECENT PAYMENT CONTACTS

        case "Anil":

        case "Rahul":

        case "Priya":

            transfer(a);

            break;


        // PAYMENT CONFIRMATION

        case "Confirm Payment":

            pay();

            break;


        // SCAN QR

        case "Scan QR":

            open("Scan QR", `

                <div class="scanner">

                    <i data-lucide="scan-qr-code"></i>

                </div>

                <p class="center">

                    Position the QR code inside the frame.

                </p>

                <p class="notice center">

                    Simulated QR scanner

                </p>

                ${button(
                    "Simulate QR Scan",
                    "Demo Scan"
                )}

            `);

            break;


        // QR PAYMENT

        case "Demo Scan":

            transfer(

                "Demo Merchant",

                "Scan & Pay"

            );

            break;


        // MY QR

        case "My QR":

            open("My QR", `

                <div class="scanner">

                    <i data-lucide="qr-code"></i>

                </div>

                <h3 class="center">

                    Mehak

                </h3>

                <p class="center">

                    Demo QR — Not valid for real payments

                </p>

                ${button("Done")}

            `);

            break;


        // YONO CASH

        case "Yono Cash":

            transfer(

                "Demo cash withdrawal",

                "Yono Cash"

            );

            break;


        // PAY BILLS

        case "Pay Bills":

            transfer(

                "Demo biller",

                "Pay Bills"

            );

            break;


        // TRANSACTION HISTORY

        case "History":

            showHistory();

            break;


        // NOTIFICATIONS

        case "Notifications":

            info(

                "Notifications",

                "No new notifications."

            );

            break;


        // VIEW ALL QUICK PAYMENTS

        case "All Payments":

            list(

                a,

                payments.map(x => x[0])

            );

            break;


        // VIEW ALL BANKING SERVICES

        case "All Services":

        case "More":

            list(

                "Banking Services",

                services.filter(

                    x => x[0] !== "More"

                ).map(x => x[0])

            );

            break;


        // SEARCH SERVICES

        case "Search": {

            open("Search Services", `

                <input
                    id="query"
                    placeholder="Search services"
                    aria-label="Search services"
                >

                <div id="results"></div>

            `);


            const render = () => {

                $("results").innerHTML = [

                    ...payments,

                    ...services

                ].filter(x =>

                    x[0].toLowerCase().includes(

                        $("query").value.toLowerCase()

                    )

                ).map(x =>

                    button(x[0], x[0], "option")

                ).join("");

            };


            $("query").oninput = render;

            render();

            break;

        }


        // CARD SERVICES

        case "Cards":

            open("Cards", `

                <div class="finger">

                    <i data-lucide="credit-card"></i>

                </div>

                <p>

                    <strong>Card Holder:</strong> Mehak

                </p>

                <p>

                    <strong>Card Number:</strong>

                    •••• •••• •••• 4561

                </p>

                <p>

                    <strong>Card Type:</strong> Debit Card

                </p>

                <p>

                    <strong>Status:</strong> Active (Demo)

                </p>

                <p class="notice">

                    Live card management is not connected.

                </p>

                ${button("Done")}

            `);

            break;


        // OTHER BANKING SERVICES

        default:

            info(

                a,

                "This service is a navigation demonstration. Live banking is not connected."

            );

    }

}


// ==========================================
// HANDLE BUTTON CLICKS
// ==========================================

document.addEventListener("click", e => {

    const b = e.target.closest("[data-action]");

    if (b) {

        action(b.dataset.action);

    }

});


// ==========================================
// REMEMBER CHECKBOX
// ==========================================

try {

    $("remember").checked =

        localStorage.getItem("demoRemember") === "true";


    $("remember").onchange = e => {

        localStorage.setItem(

            "demoRemember",

            String(e.target.checked)

        );

    };

} catch (error) {

    console.log("Local storage unavailable.");

}
