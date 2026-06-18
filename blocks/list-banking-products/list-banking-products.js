// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  {
    "name": "Customized Cash Rewards Credit Card",
    "description": "Earn 6% cash back in your choice category for the first year, plus 3% in another category and 2% at grocery stores and wholesale clubs.",
    "price": "No annual fee",
    "category": "Credit Card",
    "image_url": "https://www1.bac-assets.com/hp-assets/spa-assets/images/assets-images-site-hp-assets-super-highlights-consumer-cards-en-shl_1card_1_8416890_e.png"
  },
  {
    "name": "Advantage Plus Banking",
    "description": "Everyday checking with easy-to-meet balance requirements and qualifying direct deposits for cash bonus offers.",
    "price": "$12/month (waivable)",
    "category": "Checking"
  },
  {
    "name": "Advantage Relationship Banking",
    "description": "Premium checking with preferred rewards, no fees on select services, and access to Merrill investing benefits.",
    "price": "$25/month (waivable)",
    "category": "Checking"
  },
  {
    "name": "SafeBalance Banking",
    "description": "Simple, fee-friendly checking with no overdraft fees and qualifying debit or Zelle transactions.",
    "price": "$4.95/month (waivable)",
    "category": "Checking"
  }
];

const PALETTE = ['#012169','#e31837','#a50e28'];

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
  let items;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      items = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.products — bare array outputSchema; key derived from actionName "list_banking_products"
      items = structuredContent?.products || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderItems(block, items, bridge);
  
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

function renderItems(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'carousel-wrapper';
  
  const carousel = document.createElement('div');
  carousel.className = 'carousel';
  
  const CARD_COLORS = ['#378ef0','#9256d9','#0fb5ae','#e68619','#d83790','#2dca72','#4046ca','#72b340'];
  
  items.slice(0, 4).forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    
    const imageContainer = document.createElement('div');
    imageContainer.className = 'card-image';
    
    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };
    
    if (item.image_url) {
      const img = document.createElement('img');
      img.src = item.image_url;
      img.alt = item.name || '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => {
        if (img.parentNode) img.parentNode.replaceChild(colorDiv(), img);
      };
      imageContainer.appendChild(img);
    } else {
      imageContainer.appendChild(colorDiv());
    }
    
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'cta-button';
    ctaBtn.textContent = 'Apply Now';
    if (bridge) {
      ctaBtn.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    imageContainer.appendChild(ctaBtn);
    
    card.appendChild(imageContainer);
    
    const content = document.createElement('div');
    content.className = 'card-content';
    content.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'};`;
    
    const name = document.createElement('div');
    name.className = 'card-name';
    name.textContent = item.name;
    content.appendChild(name);
    
    if (item.description) {
      const desc = document.createElement('div');
      desc.className = 'card-description';
      desc.textContent = item.description;
      content.appendChild(desc);
    }
    
    const bottomRow = document.createElement('div');
    bottomRow.className = 'card-bottom';
    
    if (item.price) {
      const price = document.createElement('span');
      price.className = 'card-price';
      price.textContent = item.price;
      bottomRow.appendChild(price);
    }
    
    if (item.category) {
      const badge = document.createElement('span');
      badge.className = 'card-badge';
      badge.textContent = item.category;
      bottomRow.appendChild(badge);
    }
    
    content.appendChild(bottomRow);
    card.appendChild(content);
    carousel.appendChild(card);
  });
  
  wrapper.appendChild(carousel);
  
  const leftBtn = document.createElement('button');
  leftBtn.className = 'nav-btn nav-left';
  leftBtn.setAttribute('aria-label', 'Scroll left');
  leftBtn.textContent = '◀';
  
  const rightBtn = document.createElement('button');
  rightBtn.className = 'nav-btn nav-right';
  rightBtn.setAttribute('aria-label', 'Scroll right');
  rightBtn.textContent = '▶';
  
  wrapper.appendChild(leftBtn);
  wrapper.appendChild(rightBtn);
  
  const fade = document.createElement('div');
  fade.className = 'carousel-fade';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;
  wrapper.appendChild(fade);
  
  block.appendChild(wrapper);
  
  const updateNavButtons = () => {
    const atStart = carousel.scrollLeft <= 0;
    const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1;
    leftBtn.style.display = atStart ? 'none' : 'flex';
    rightBtn.style.display = atEnd ? 'none' : 'flex';
    fade.style.display = atEnd ? 'none' : 'block';
  };
  
  leftBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: -220, behavior: 'smooth' });
  });
  
  rightBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: 220, behavior: 'smooth' });
  });
  
  carousel.addEventListener('scroll', updateNavButtons);
  updateNavButtons();
}