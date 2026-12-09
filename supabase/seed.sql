-- Seed file for Sea Land Aquarium P1 (17 Storefront Categories in English and Telugu)

insert into public.categories (name_en, name_te, slug, sort_order, is_active)
values
  ('Freshwater Fish', 'మంచినీటి చేపలు', 'freshwater-fish', 1, true),
  ('Marine Fish', 'సముద్రపు చేపలు', 'marine-fish', 2, true),
  ('Corals and Invertebrates', 'పగడాలు & అకశేరుకాలు', 'corals-invertebrates', 3, true),
  ('Shrimp and Snails', 'రొయ్యలు & నత్తలు', 'shrimp-snails', 4, true),
  ('Aquatic Plants', 'నీటి మొక్కలు', 'aquatic-plants', 5, true),
  ('Aquariums and Tanks', 'అక్వేరియంలు & ట్యాంకులు', 'aquariums-tanks', 6, true),
  ('Filters and Pumps', 'ఫిల్టర్లు & పంపులు', 'filters-pumps', 7, true),
  ('Lighting', 'లైటింగ్', 'lighting', 8, true),
  ('Heaters and Chillers', 'హీటర్లు & చిల్లర్లు', 'heaters-chillers', 9, true),
  ('Air Pumps and CO2', 'ఎయిర్ పంపులు & CO2', 'air-pumps-co2', 10, true),
  ('Substrate and Decor', 'సబ్‌స్ట్రేట్ & డెకర్', 'substrate-decor', 11, true),
  ('Fish Food', 'చేపల ఆహారం', 'fish-food', 12, true),
  ('Water Care and Medicines', 'నీటి సంరక్షణ & మందులు', 'water-care-medicines', 13, true),
  ('Test Kits', 'వాటర్ టెస్ట్ కిట్లు', 'test-kits', 14, true),
  ('Pond Supplies', 'పాండ్ సామగ్రి', 'pond-supplies', 15, true),
  ('Cleaning Tools', 'క్లీనింగ్ పరికరాలు', 'cleaning-tools', 16, true),
  ('Aquarium Services', 'అక్వేరియం సేవలు', 'aquarium-services', 17, true)
on conflict (slug) do update set
  name_en = excluded.name_en,
  name_te = excluded.name_te,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;
