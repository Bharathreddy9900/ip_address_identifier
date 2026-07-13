function processIPAddress() {
    const ipInput = document.getElementById('ipInput').value.trim();
    const resultBox = document.getElementById('resultBox');
    const versionBadge = document.getElementById('versionBadge');
    const classBadge = document.getElementById('classBadge');
    const anatomyVisual = document.getElementById('anatomyVisual');
    const stepList = document.getElementById('stepList');
    const practicalContext = document.getElementById('practicalContext');
    const dnsResult = document.getElementById('dnsResult');

    if (ipInput === "") {
        alert("Please enter an IP address first!");
        return;
    }

    // Reset layout containers
    resultBox.classList.remove('hidden');
    anatomyVisual.innerHTML = "";
    stepList.innerHTML = "";
    dnsResult.innerText = "Checking DNS record lookup...";
    classBadge.classList.remove('error-badge');

    let isPublic = false;

    // ==========================================
    // CASE 1: IPv4 PROCESSING
    // ==========================================
    if (ipInput.includes('.')) {
        versionBadge.innerText = "IPv4";
        const octets = ipInput.split('.');

        // Comprehensive Strict Validation Check
        if (octets.length !== 4 || octets.some(num => num === '' || isNaN(num) || num < 0 || num > 255 || (num.length > 1 && num.startsWith('0')))) {
            showError("Invalid IPv4", "Validation Failed: An IPv4 address must have 4 blocks separated by periods. Each block must be an integer between 0 and 255 with no leading zeroes.");
            return;
        }

        // Build UI anatomy pieces
        octets.forEach((octet, index) => {
            const span = document.createElement('span');
            span.innerText = octet;
            span.classList.add('ip-segment');
            if (index === 0) span.classList.add('highlight');
            anatomyVisual.appendChild(span);
            if (index < 3) {
                const dot = document.createElement('span');
                dot.innerText = ".";
                dot.classList.add('ip-segment', 'delimiter');
                anatomyVisual.appendChild(dot);
            }
        });

        const firstOctet = parseInt(octets[0]);
        const secondOctet = parseInt(octets[1]);
        let className = "";
        let steps = [];
        let context = "";

        steps.push(`<strong>Step 1: Check Structure:</strong> Address verified as perfectly structured into 4 standard 8-bit numeric chunks.`);
        steps.push(`<strong>Step 2: Isolate Class Identifier:</strong> Evaluated the first block value: <span style="color:#2563eb; font-weight:bold">${firstOctet}</span>.`);

        // Checking private spaces
        let isPrivate = (firstOctet === 10) || 
                        (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) || 
                        (firstOctet === 192 && secondOctet === 168);

        if (firstOctet >= 1 && firstOctet <= 126) {
            className = "Class A";
            steps.push(`<strong>Step 3: Check Boundaries:</strong> ${firstOctet} is within Class A limits (1-126).`);
            isPublic = !isPrivate;
        } else if (firstOctet === 127) {
            className = "Loopback (Private)";
            steps.push(`<strong>Step 3: Check Boundaries:</strong> 127 is explicitly reserved for system loopbacks.`);
            isPublic = false;
        } else if (firstOctet >= 128 && firstOctet <= 191) {
            className = "Class B";
            steps.push(`<strong>Step 3: Check Boundaries:</strong> ${firstOctet} matches Class B parameters (128-191).`);
            isPublic = !isPrivate;
        } else if (firstOctet >= 192 && firstOctet <= 223) {
            className = "Class C";
            steps.push(`<strong>Step 3: Check Boundaries:</strong> ${firstOctet} matches Class C parameters (192-223).`);
            isPublic = !isPrivate;
        } else {
            className = "Reserved (Special)";
            steps.push(`<strong>Step 3: Check Boundaries:</strong> ${firstOctet} falls inside Class D/E networking spaces.`);
            isPublic = false;
        }

        steps.push(`<strong>Step 4: Scope Assessment:</strong> Determined address to be a <strong>${isPublic ? 'Public Internet Route' : 'Private/Internal Space'}</strong> address.`);
        
        context = isPublic 
            ? "This is a Public IP. It is visible to the entire global internet and maps uniquely to live web infrastructure."
            : "This is a Private/Local IP. It is only accessible within an internal home or corporate local area network (LAN).";

        classBadge.innerText = className;
        practicalContext.innerText = context;
        renderSteps(steps);

        if (isPublic) {
            fetchDNS(ipInput);
        } else {
            dnsResult.innerText = "❌ None (Private/Local IP addresses do not have public DNS records)";
        }

    // ==========================================
    // CASE 2: IPv6 PROCESSING
    // ==========================================
    } else if (ipInput.includes(':')) {
        versionBadge.innerText = "IPv6";
        const cleanIP = ipInput.toLowerCase();

        // Advanced IPv6 Basic Validation Check
        const blocks = ipInput.split(':');
        const hexRegex = /^[0-9a-fA-F]{0,4}$/;
        const isValidHex = blocks.every(b => hexRegex.test(b));
        const colonCount = (ipInput.match(/:/g) || []).length;

        if (!isValidHex || colonCount > 7 || blocks.length < 3) {
            showError("Invalid IPv6", "Validation Failed: Not a valid structural hexadecimal configuration. Check block formatting guidelines.");
            return;
        }

        const displaySpan = document.createElement('span');
        displaySpan.innerText = ipInput;
        displaySpan.classList.add('ip-segment', 'highlight');
        anatomyVisual.appendChild(displaySpan);

        let typeName = "";
        let steps = [];
        let context = "";

        steps.push(`<strong>Step 1: Check Structure:</strong> Address verified as using 128-bit hexadecimal encoding rows.`);

        if (cleanIP === "::1") {
            typeName = "Loopback";
            isPublic = false;
        } else if (cleanIP.startsWith("fe80")) {
            typeName = "Link-Local (Private)";
            isPublic = false;
        } else if (cleanIP.startsWith("2") || cleanIP.startsWith("3")) {
            typeName = "Global Unicast (Public)";
            isPublic = true;
        } else {
            typeName = "Local/Reserved";
            isPublic = false;
        }

        steps.push(`<strong>Step 2: Read Prefix Groupings:</strong> Evaluated the initial prefix signature.`);
        steps.push(`<strong>Step 3: Final Classification:</strong> Set type categorization directly as <strong>${typeName}</strong>.`);

        context = isPublic 
            ? "This is a Public Global Unicast address used to navigate modern open web infrastructures across the globe."
            : "This is a Private, Local, or Loopback address isolated safely inside your local hardware loop frameworks.";

        classBadge.innerText = typeName;
        practicalContext.innerText = context;
        renderSteps(steps);

        if (isPublic) {
            fetchDNS(ipInput);
        } else {
            dnsResult.innerText = "❌ None (Private/Local IPv6 targets do not hold records on public global nameservers)";
        }

    } else {
        showError("Invalid Entry", "Check formatting: IPv4 targets require periods; IPv6 targets require colons.");
    }
}

// ==========================================
// LIVE GOOGLE PUBLIC DNS API INTERACTION LOGIC
// ==========================================
async function fetchDNS(ipAddress) {
    const dnsResult = document.getElementById('dnsResult');
    try {
        // We query type PTR (Pointer Record) which performs reverse DNS lookups
        const response = await fetch(`https://dns.google/resolve?name=${ipAddress}&type=PTR`);
        const data = await response.json();
        
        if (data.Answer && data.Answer.length > 0) {
            // Extracted the resolved domain name from Google's data sheet
            let hostname = data.Answer[0].data;
            // Trim any trailing dots returned by DNS responses
            if (hostname.endsWith('.')) hostname = hostname.slice(0, -1);
            
            dnsResult.innerHTML = `✅ <strong>${hostname}</strong>`;
        } else {
            dnsResult.innerText = "❓ Valid Public IP, but no active Reverse DNS (PTR) domain mapping was found.";
        }
    } catch (error) {
        dnsResult.innerText = "⚠️ Network timeout or DNS lookup failure occurred during query execution.";
    }
}

function renderSteps(stepArray) {
    const stepList = document.getElementById('stepList');
    stepArray.forEach(stepHtml => {
        const li = document.createElement('li');
        li.innerHTML = stepHtml;
        stepList.appendChild(li);
    });
}

function showError(title, message) {
    document.getElementById('versionBadge').innerText = "ERROR";
    const classBadge = document.getElementById('classBadge');
    classBadge.innerText = title;
    classBadge.classList.add('error-badge');
    document.getElementById('dnsResult').innerText = "❌ N/A";
    document.getElementById('practicalContext').innerText = message;
}