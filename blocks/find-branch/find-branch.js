// Sample data for standalone EDS preview (no bridge).
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  {
    name: 'Financial Center - Downtown',
    address: '123 Main Street, San Francisco, CA 94102',
    phone: '(415) 555-0100',
    hours: 'Mon-Fri: 9:00 AM - 5:00 PM, Sat: 9:00 AM - 1:00 PM',
    services: ['Personal Banking', 'Business Banking', 'Mortgage Services', 'ATM']
  },
  {
    name: 'Financial Center - Mission District',
    address: '456 Valencia Street, San Francisco, CA 94110',
    phone: '(415) 555-0200',
    hours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 10:00 AM - 2:00 PM',
    services: ['Personal Banking', 'Investment Services', 'Safe Deposit Box', 'ATM']
  }
];

// Brand palette from BuildWidgetRequest
const PALETTE = ['#012169', '#e31837', '#a50e28'];

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s=c/255; return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4); };
  const relLum = (r,g,b) => 0.2126*lum(r)+0.7152*lum(g)+0.0722*lum(b);
  if (relLum(r,g,b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo=0, hi=1;
  for (let i=0; i<20; i++) {
    const mid=(lo+hi)/2;
    if (relLum(Math.round(r*mid),Math.round(g*mid),Math.round(b*mid)) > 0.12) hi=mid; else lo=mid;
  }
  const dr=Math.round(r*lo), dg=Math.round(g*lo), db=Math.round(b*lo);
  return { bg:`#${dr.toString(16).padStart(2,'0')}${dg.toString(16).padStart(2,'0')}${db.toString(16).padStart(2,'0')}`, fg:'#ffffff' };
}

const theme = getThemedCardBg(PALETTE);

export default async function decorate(block, bridge) {
  let branches;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      branches = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.branches — bare array outputSchema; key derived from actionName "find_branch"
      branches = structuredContent?.branches || [];
    }
  } else {
    branches = SAMPLE_DATA;
  }

  block.textContent = '';

  if (!branches || branches.length === 0) {
    renderSearchCard(block, bridge);
  } else {
    renderBranches(block, branches, bridge);
  }

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderSearchCard(block, bridge) {
  const searchCard = document.createElement('div');
  searchCard.className = 'find-branch-search-card';
  searchCard.style.cssText = `background:${theme?.bg ?? '#1a3a5c'};color:${theme?.fg ?? '#fff'}`;

  const pinIcon = document.createElement('div');
  pinIcon.className = 'find-branch-pin-icon';
  pinIcon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>';
  searchCard.appendChild(pinIcon);

  const heading = document.createElement('h3');
  heading.textContent = 'Find a branch near you';
  searchCard.appendChild(heading);

  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Enter ZIP code...';
  input.className = 'find-branch-zip-input';
  searchCard.appendChild(input);

  const button = document.createElement('button');
  button.className = 'find-branch-search-btn';
  button.textContent = 'Find Nearby';
  if (bridge) {
    button.addEventListener('click', () => {
      const zip = input.value.trim();
      if (zip) {
        bridge.sendMessage(`Find branches near ${zip}`);
      }
    });
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const zip = input.value.trim();
        if (zip) {
          bridge.sendMessage(`Find branches near ${zip}`);
        }
      }
    });
  }
  searchCard.appendChild(button);

  block.appendChild(searchCard);
}

function renderBranches(block, branches, bridge) {
  const container = document.createElement('div');
  container.className = 'find-branch-results';

  const displayBranches = branches.slice(0, 2);

  displayBranches.forEach((branch) => {
    const card = document.createElement('div');
    card.className = 'find-branch-card';
    card.style.cssText = `background:${theme?.bg ?? '#1a3a5c'};color:${theme?.fg ?? '#fff'}`;

    const pinCircle = document.createElement('div');
    pinCircle.className = 'find-branch-pin-circle';
    pinCircle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>';
    card.appendChild(pinCircle);

    const name = document.createElement('div');
    name.className = 'find-branch-name';
    name.textContent = branch.name;
    card.appendChild(name);

    const address = document.createElement('div');
    address.className = 'find-branch-address';
    address.textContent = branch.address;
    card.appendChild(address);

    if (branch.phone) {
      const phone = document.createElement('div');
      phone.className = 'find-branch-phone';
      phone.textContent = branch.phone;
      card.appendChild(phone);
    }

    if (branch.hours) {
      const hours = document.createElement('div');
      hours.className = 'find-branch-hours';
      hours.textContent = branch.hours;
      card.appendChild(hours);
    }

    container.appendChild(card);
  });

  block.appendChild(container);
}
