-- Official Biswajit Power Hub profile.
-- Fills the singleton settings row only while contact details are still empty,
-- so a later save from the admin panel is left unchanged.

alter table public.showroom_settings
  add column if not exists profile jsonb not null default '{}'::jsonb;

update public.showroom_settings
set
  name = 'BISWAJIT POWER HUB',
  tagline = 'Powering Every Ride',
  subtitle = 'Real Products. Real People. Real Trust.',
  phones = '[
    {"label":"WhatsApp & Call","number":"+91 9635505436"},
    {"label":"Additional Call","number":"+91 9775441797"}
  ]'::jsonb,
  whatsapp = '+91 9635505436',
  address = 'Nimtala (Near Punjab National Bank), Chunakhali, Berhampore, Murshidabad, West Bengal – 742149.',
  maps_url = 'https://www.google.com/maps/search/?api=1&query=Nimtala%2C%20Chunakhali%2C%20Berhampore%2C%20Murshidabad%2C%20West%20Bengal%20742149',
  maps_embed_url = 'https://www.google.com/maps?q=Nimtala%2C%20Chunakhali%2C%20Berhampore%2C%20Murshidabad%2C%20West%20Bengal%20742149&output=embed',
  opening_hours = '[{"label":"Monday to Sunday","hours":"9:00 AM – 8:30 PM"}]'::jsonb,
  meta_title = 'BISWAJIT POWER HUB',
  meta_description = 'Biswajit Power Hub is your local destination for electric mobility in Berhampore, Murshidabad, West Bengal.',
  accent_color = '#1D4ED8',
  profile = $profile$
{
  "shortName": "BPH",
  "philosophy": "Real Products. Real People. Real Trust.",
  "category": "Electric Scooters, Batteries & Spare Parts",
  "businessType": "Electric vehicle showroom and service centre",
  "website": "https://biswajitpowerhub.in",
  "languages": ["English", "Bengali"],
  "area": "Nimtala, Chunakhali",
  "town": "Berhampore",
  "landmark": "Near Punjab National Bank",
  "district": "Murshidabad",
  "state": "West Bengal",
  "pinCode": "742149",
  "country": "India",
  "about": [
    "Biswajit Power Hub is your local destination for electric mobility in Berhampore, Murshidabad, West Bengal.",
    "We specialise in electric scooters, Graphine and Lithium LFP batteries, battery upgrades, spare parts, accessories, servicing and repairs.",
    "Our commitment extends beyond selling electric scooters. With complimentary scheduled servicing, motor and controller warranty coverage, battery warranty options, EMI facilities and dedicated after-sales support, we aim to provide a convenient electric vehicle ownership experience."
  ],
  "mission": "Our mission is to make electric mobility more accessible, affordable and sustainable for everyone.",
  "services": [
    "Electric scooter sales",
    "Graphine (Acid) batteries",
    "Lithium batteries",
    "Lithium LFP batteries",
    "Battery replacements and upgrades",
    "Electric scooter spare parts",
    "Electric scooter accessories",
    "Free servicing",
    "Paid servicing and maintenance",
    "Electric scooter repairs",
    "After-sales support",
    "EMI and financing assistance",
    "Customer purchase guidance"
  ],
  "warranties": [
    {"component": "Motor", "period": "1 year"},
    {"component": "Controller", "period": "1 year"},
    {"component": "Graphine (Acid) battery", "period": "1 year"},
    {"component": "Lithium battery", "period": "2 years"},
    {"component": "Lithium Pro battery", "period": "3 years"}
  ],
  "warrantyNote": "All warranties are subject to the applicable product warranty terms and conditions.",
  "afterSales": [
    "Complimentary scheduled servicing for eligible scooter purchases.",
    "Regular vehicle maintenance and inspection.",
    "Motor and controller warranty assistance.",
    "Battery health checking and replacement assistance.",
    "Electrical and mechanical repair support.",
    "Spare parts replacement.",
    "Paid servicing after complimentary service entitlement.",
    "Assistance with warranty claims.",
    "Ongoing customer support after purchase."
  ],
  "finance": [
    "Bajaj Finance EMI options.",
    "Instalment-based purchase assistance.",
    "Customer guidance regarding financing and documentation."
  ],
  "financeNote": "Finance subject to lender eligibility and approval.",
  "highlights": [
    "1 Year Motor Warranty",
    "1 Year Controller Warranty",
    "Up to 3 Years Battery Warranty",
    "Free Scheduled Servicing",
    "Easy EMI Options",
    "Spare Parts & Accessories",
    "After-Sales Support",
    "Open 7 Days a Week"
  ],
  "termsNote": "Warranty, complimentary servicing and financing are subject to applicable terms and conditions.",
  "secondaryColor": "#C8102E",
  "contactColor": "#166534"
}
$profile$::jsonb
where id = 1
  and coalesce(phones, '[]'::jsonb) = '[]'::jsonb
  and coalesce(profile, '{}'::jsonb) = '{}'::jsonb;
