import { NextRequest, NextResponse } from "next/server";

function getIllustration(slug: string, view: string): string {
  const isAlt = view === "2";
  const isThird = view === "3";

  // 1. 7-Piece Silicone & Acacia Utensil Set in Crock
  if (slug.includes("utensil-set")) {
    const accent = isAlt ? "#5F7A61" : isThird ? "#D8CFC2" : "#C25E43";
    const bg1 = isAlt ? "#EEF3EE" : isThird ? "#F5F2EC" : "#F9EFEA";
    return `
      <rect width="800" height="800" fill="${bg1}"/>
      <circle cx="400" cy="390" r="270" fill="#FFFFFF" opacity="0.82"/>
      <ellipse cx="400" cy="655" rx="165" ry="24" fill="#1C1917" opacity="0.09"/>
      <g transform="rotate(-14 330 430)">
        <rect x="318" y="275" width="18" height="190" rx="9" fill="#9A6338"/>
        <rect x="292" y="150" width="70" height="130" rx="18" fill="${accent}"/>
        <rect x="308" y="175" width="8" height="75" rx="4" fill="${bg1}" opacity="0.7"/>
        <rect x="324" y="175" width="8" height="75" rx="4" fill="${bg1}" opacity="0.7"/>
        <rect x="340" y="175" width="8" height="75" rx="4" fill="${bg1}" opacity="0.7"/>
      </g>
      <g>
        <rect x="391" y="255" width="18" height="205" rx="9" fill="#85512A"/>
        <ellipse cx="400" cy="190" rx="42" ry="68" fill="${accent}"/>
        <ellipse cx="390" cy="178" rx="12" ry="30" fill="#FFFFFF" opacity="0.22"/>
      </g>
      <g transform="rotate(15 470 430)">
        <rect x="460" y="275" width="18" height="190" rx="9" fill="#A86E40"/>
        <ellipse cx="469" cy="198" rx="34" ry="66" fill="none" stroke="${accent}" stroke-width="8"/>
        <ellipse cx="469" cy="198" rx="18" ry="66" fill="none" stroke="${accent}" stroke-width="7"/>
      </g>
      <path d="M285 430 H515 L495 645 C493 656 483 664 471 664 H329 C317 664 307 656 305 645 Z" fill="#FAF6F0" stroke="#E4DDD3" stroke-width="4"/>
      <rect x="278" y="420" width="244" height="24" rx="12" fill="#EFE9DF"/>
      <circle cx="400" cy="548" r="34" fill="${accent}" opacity="0.16"/>
      <text x="400" y="554" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#574B42" letter-spacing="3">DOILYCO</text>
    `;
  }

  // 2. Pro-Forged Stainless Steel Rack Set
  if (slug.includes("stainless") && slug.includes("rack")) {
    return `
      <rect width="800" height="800" fill="#F1F3F5"/>
      <circle cx="400" cy="400" r="275" fill="#FFFFFF" opacity="0.88"/>
      <ellipse cx="400" cy="650" rx="200" ry="20" fill="#1C1917" opacity="0.08"/>
      <!-- Hanging rack frame -->
      <rect x="230" y="180" width="340" height="16" rx="8" fill="#6B7280"/>
      <rect x="245" y="190" width="12" height="445" fill="#9CA3AF"/>
      <rect x="543" y="190" width="12" height="445" fill="#9CA3AF"/>
      <rect x="215" y="628" width="370" height="20" rx="10" fill="#4B5563"/>
      <!-- Hanging ladle -->
      <rect x="308" y="196" width="12" height="260" rx="6" fill="#9CA3AF"/>
      <path d="M274 452 H354 C354 500 274 500 274 452 Z" fill="#6B7280"/>
      <!-- Hanging slotted turner -->
      <rect x="394" y="196" width="12" height="235" rx="6" fill="#9CA3AF"/>
      <rect x="366" y="425" width="68" height="105" rx="12" fill="#9CA3AF" stroke="#6B7280" stroke-width="3"/>
      <line x1="386" y1="445" x2="386" y2="508" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <line x1="400" y1="445" x2="400" y2="508" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <line x1="414" y1="445" x2="414" y2="508" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <!-- Hanging skimmer -->
      <rect x="480" y="196" width="12" height="245" rx="6" fill="#9CA3AF"/>
      <circle cx="486" cy="482" r="42" fill="#D1D5DB" stroke="#6B7280" stroke-width="6"/>
    `;
  }

  // 3. Seamless Silicone Spatula Trio
  if (slug.includes("spatula-trio")) {
    const c = isAlt ? "#292524" : "#C25E43";
    return `
      <rect width="800" height="800" fill="#F9F1EC"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.84"/>
      <g transform="rotate(-12 275 420)">
        <rect x="264" y="340" width="22" height="260" rx="11" fill="${c}"/>
        <path d="M242 185 H308 L302 348 H248 Z" fill="${c}"/>
      </g>
      <g>
        <rect x="388" y="330" width="24" height="280" rx="12" fill="${c}"/>
        <ellipse cx="400" cy="240" rx="52" ry="96" fill="${c}"/>
        <ellipse cx="386" cy="222" rx="14" ry="42" fill="#FFFFFF" opacity="0.22"/>
      </g>
      <g transform="rotate(12 525 420)">
        <rect x="515" y="350" width="20" height="250" rx="10" fill="${c}"/>
        <path d="M500 205 Q538 195 544 355 H506 Z" fill="${c}"/>
      </g>
    `;
  }

  // 4. Beveled Slotted Fish / Dosa Turner
  if (slug.includes("turner") || slug.includes("flipper")) {
    return `
      <rect width="800" height="800" fill="#F5F1EB"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.85"/>
      <g transform="rotate(-22 400 400)">
        <rect x="386" y="425" width="28" height="225" rx="14" fill="#6D4325"/>
        <circle cx="400" cy="475" r="5" fill="#E5E7EB"/>
        <circle cx="400" cy="565" r="5" fill="#E5E7EB"/>
        <rect x="392" y="355" width="16" height="75" fill="#9CA3AF"/>
        <path d="M325 155 H475 L455 360 H345 Z" fill="#D1D5DB" stroke="#C25E43" stroke-width="10"/>
        <rect x="358" y="195" width="12" height="125" rx="6" fill="#FAF8F5"/>
        <rect x="394" y="195" width="12" height="125" rx="6" fill="#FAF8F5"/>
        <rect x="430" y="195" width="12" height="125" rx="6" fill="#FAF8F5"/>
      </g>
    `;
  }

  // 5. Hand-Carved Teak Spurtle Set
  if (slug.includes("teak") || slug.includes("spurtle")) {
    return `
      <rect width="800" height="800" fill="#F7F1E8"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.82"/>
      <g transform="rotate(-10 290 400)">
        <rect x="275" y="170" width="36" height="450" rx="18" fill="#8B5A2B"/>
        <ellipse cx="293" cy="240" rx="10" ry="32" fill="#F7F1E8"/>
        <ellipse cx="293" cy="315" rx="10" ry="32" fill="#F7F1E8"/>
      </g>
      <g>
        <path d="M372 165 H434 L418 625 C418 638 388 638 388 625 Z" fill="#A06735"/>
      </g>
      <g transform="rotate(11 510 400)">
        <rect x="496" y="185" width="26" height="435" rx="13" fill="#784920"/>
      </g>
    `;
  }

  // 6. Damascus Chef's Knife
  if (slug.includes("knife")) {
    return `
      <rect width="800" height="800" fill="#F2EFE9"/>
      <circle cx="400" cy="400" r="280" fill="#FAF8F4"/>
      <ellipse cx="410" cy="610" rx="230" ry="20" fill="#1C1917" opacity="0.08"/>
      <g transform="rotate(-28 400 400)">
        <path d="M120 390 Q280 355 470 368 L470 432 Q260 442 120 390 Z" fill="#D6D3CE" stroke="#A8A29E" stroke-width="3"/>
        <path d="M145 392 Q290 375 455 384" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.65"/>
        <path d="M175 406 Q310 418 455 408" fill="none" stroke="#78716C" stroke-width="2" stroke-dasharray="14 8" opacity="0.45"/>
        <rect x="468" y="366" width="20" height="68" rx="4" fill="#78716C"/>
        <path d="M488 370 H655 C675 370 685 386 680 404 C676 420 662 432 644 432 H488 Z" fill="#7C4D2B"/>
        <circle cx="535" cy="400" r="6" fill="#E7E5E4"/>
        <circle cx="585" cy="400" r="6" fill="#E7E5E4"/>
        <circle cx="635" cy="400" r="6" fill="#D6B370"/>
      </g>
    `;
  }

  // 7. Kitchen Shears
  if (slug.includes("shears")) {
    return `
      <rect width="800" height="800" fill="#F2F1EE"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.86"/>
      <g transform="rotate(-24 400 400)">
        <!-- Blades -->
        <path d="M385 160 L415 395 L378 395 Z" fill="#D1D5DB" stroke="#6B7280" stroke-width="3"/>
        <path d="M425 160 L385 395 L422 395 Z" fill="#9CA3AF" stroke="#4B5563" stroke-width="3"/>
        <circle cx="402" cy="378" r="12" fill="#C25E43"/>
        <!-- Handles -->
        <ellipse cx="348" cy="525" rx="48" ry="88" fill="none" stroke="#1C1917" stroke-width="26"/>
        <ellipse cx="456" cy="525" rx="48" ry="88" fill="none" stroke="#C25E43" stroke-width="26"/>
      </g>
    `;
  }

  // 8. Locking Kitchen Tongs
  if (slug.includes("tongs")) {
    return `
      <rect width="800" height="800" fill="#F8F0EB"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.85"/>
      <g transform="rotate(16 400 400)">
        <circle cx="400" cy="175" r="26" fill="none" stroke="#6B7280" stroke-width="12"/>
        <!-- Left & right steel arms -->
        <path d="M388 198 L335 510" stroke="#9CA3AF" stroke-width="18" stroke-linecap="round"/>
        <path d="M412 198 L465 510" stroke="#9CA3AF" stroke-width="18" stroke-linecap="round"/>
        <!-- Silicone grip overlays -->
        <path d="M372 285 L352 405" stroke="#C25E43" stroke-width="22" stroke-linecap="round"/>
        <path d="M428 285 L448 405" stroke="#C25E43" stroke-width="22" stroke-linecap="round"/>
        <!-- Scalloped Silicone Heads -->
        <ellipse cx="326" cy="565" rx="26" ry="62" fill="#C25E43"/>
        <ellipse cx="474" cy="565" rx="26" ry="62" fill="#C25E43"/>
      </g>
    `;
  }

  // 9a. French Balloon Whisk & Silicone Basting Brush
  if (slug.includes("whisk") && slug.includes("brush")) {
    return `
      <rect width="800" height="800" fill="#F4F6F8"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.88"/>
      <!-- Balloon Whisk Left -->
      <rect x="295" y="420" width="22" height="205" rx="11" fill="#1D2A49"/>
      <ellipse cx="306" cy="290" rx="58" ry="132" fill="none" stroke="#9CA3AF" stroke-width="8"/>
      <ellipse cx="306" cy="290" rx="34" ry="132" fill="none" stroke="#9CA3AF" stroke-width="7"/>
      <ellipse cx="306" cy="290" rx="13" ry="132" fill="none" stroke="#9CA3AF" stroke-width="6"/>
      <!-- Silicone Basting Brush Right -->
      <rect x="488" y="340" width="22" height="275" rx="11" fill="#C25E43"/>
      <rect x="460" y="255" width="78" height="90" rx="14" fill="#C25E43"/>
      <line x1="472" y1="185" x2="472" y2="255" stroke="#D8C7B3" stroke-width="8" stroke-linecap="round"/>
      <line x1="486" y1="185" x2="486" y2="255" stroke="#D8C7B3" stroke-width="8" stroke-linecap="round"/>
      <line x1="500" y1="185" x2="500" y2="255" stroke="#D8C7B3" stroke-width="8" stroke-linecap="round"/>
      <line x1="514" y1="185" x2="514" y2="255" stroke="#D8C7B3" stroke-width="8" stroke-linecap="round"/>
      <line x1="528" y1="185" x2="528" y2="255" stroke="#D8C7B3" stroke-width="8" stroke-linecap="round"/>
    `;
  }

  // 9b. Spider Skimmer & Fine Sieve Strainer
  if (slug.includes("skimmer") || slug.includes("strainer")) {
    return `
      <rect width="800" height="800" fill="#F2F4F7"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.88"/>
      <!-- Spider Skimmer Left -->
      <rect x="298" y="175" width="14" height="265" rx="7" fill="#9CA3AF"/>
      <circle cx="305" cy="515" r="76" fill="#E5E7EB" stroke="#4B5563" stroke-width="10"/>
      <circle cx="305" cy="515" r="50" fill="none" stroke="#9CA3AF" stroke-width="4" stroke-dasharray="10 7"/>
      <circle cx="305" cy="515" r="26" fill="none" stroke="#9CA3AF" stroke-width="4" stroke-dasharray="8 6"/>
      <!-- Fine Mesh Sieve Right -->
      <rect x="515" y="210" width="16" height="225" rx="8" fill="#1D2A49"/>
      <circle cx="523" cy="495" r="62" fill="#F3F4F6" stroke="#9CA3AF" stroke-width="12"/>
    `;
  }

  // 9c. Ladle & Serving Spoon
  if (slug.includes("ladle") || slug.includes("whisk")) {
    return `
      <rect width="800" height="800" fill="#EFF3F0"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.85"/>
      <!-- Ladle Left -->
      <rect x="252" y="190" width="14" height="310" rx="7" fill="#9CA3AF"/>
      <path d="M205 495 H315 C315 570 205 570 205 495 Z" fill="#6B7280"/>
      <!-- Balloon Whisk Center -->
      <rect x="390" y="425" width="20" height="195" rx="10" fill="#4B5563"/>
      <ellipse cx="400" cy="295" rx="55" ry="130" fill="none" stroke="#9CA3AF" stroke-width="7"/>
      <ellipse cx="400" cy="295" rx="32" ry="130" fill="none" stroke="#9CA3AF" stroke-width="6"/>
      <ellipse cx="400" cy="295" rx="12" ry="130" fill="none" stroke="#9CA3AF" stroke-width="6"/>
      <!-- Spider Strainer Right -->
      <rect x="536" y="190" width="14" height="275" rx="7" fill="#9CA3AF"/>
      <circle cx="543" cy="520" r="56" fill="#E5E7EB" stroke="#6B7280" stroke-width="8"/>
      <circle cx="543" cy="520" r="34" fill="none" stroke="#9CA3AF" stroke-width="4" stroke-dasharray="8 6"/>
    `;
  }

  // 10. Measuring Spoons, Cups & Peeler Kit
  if (slug.includes("measuring") || slug.includes("peeler")) {
    return `
      <rect width="800" height="800" fill="#FBF5EC"/>
      <circle cx="400" cy="400" r="270" fill="#FFFFFF" opacity="0.86"/>
      <circle cx="340" cy="235" r="26" fill="none" stroke="#D4AF6A" stroke-width="8"/>
      <!-- Fanned Brass Measuring Spoons -->
      <g transform="rotate(-22 340 250)">
        <rect x="333" y="255" width="14" height="225" rx="7" fill="#D4AF6A"/>
        <ellipse cx="340" cy="510" rx="38" ry="46" fill="#C59B4E"/>
      </g>
      <g>
        <rect x="333" y="255" width="14" height="215" rx="7" fill="#E0BE7B"/>
        <ellipse cx="340" cy="495" rx="30" ry="36" fill="#D4AF6A"/>
      </g>
      <g transform="rotate(22 340 250)">
        <rect x="333" y="255" width="14" height="195" rx="7" fill="#C59B4E"/>
        <ellipse cx="340" cy="470" rx="22" ry="26" fill="#B68B3E"/>
      </g>
      <!-- Y-Peeler on Right -->
      <path d="M510 295 H605 L580 385 H535 Z" fill="none" stroke="#4B5563" stroke-width="16" stroke-linejoin="round"/>
      <line x1="516" y1="302" x2="599" y2="302" stroke="#D1D5DB" stroke-width="8"/>
      <rect x="544" y="385" width="26" height="185" rx="13" fill="#C25E43"/>
    `;
  }

  // Fallback Doilyco Kitchen Utensil Card
  return `
    <rect width="800" height="800" fill="#F5EFE8"/>
    <circle cx="400" cy="400" r="260" fill="#FFFFFF" opacity="0.82"/>
    <rect x="270" y="250" width="260" height="310" rx="36" fill="#C25E43" opacity="0.9"/>
    <rect x="295" y="325" width="210" height="160" rx="18" fill="#FAF8F5"/>
    <text x="400" y="395" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1C1917" letter-spacing="4">DOILYCO</text>
    <text x="400" y="432" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#78716C">KITCHEN UTENSILS</text>
  `;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const view = request.nextUrl.searchParams.get("v") || "1";
  const body = getIllustration(slug.toLowerCase(), view);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  ${body}
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
